import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { authenticateRequest } from './middleware/auth.js'
import { Record, recordResources } from './models/Record.js'
import { handleAuthRequest } from './routes/auth.js'

const port = Number(process.env.PORT || 3001)
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters before starting the API')
}
const resources = new Set(recordResources.filter((resource) => resource !== 'profile'))
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

const getRecords = async (resource) => {
  const records = await Record.find({ resource }).sort({ position: 1, _id: 1 }).lean()
  return records.map(({ data }) => data)
}

const isAllowedOrigin = (origin) => {
  if (allowedOrigins.has(origin)) return true
  try {
    const url = new URL(origin)
    return (
      url.protocol === 'http:' &&
      ['localhost', '127.0.0.1'].includes(url.hostname) &&
      Number(url.port) >= 5173 &&
      Number(url.port) <= 5199
    )
  } catch {
    return false
  }
}

const sendJson = (response, status, value) => {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  response.end(JSON.stringify(value))
}

const readJsonBody = async (request) => {
  const chunks = []
  let length = 0

  for await (const chunk of request) {
    length += chunk.length
    if (length > 1024 * 1024) {
      const error = new Error('Request body exceeds the 1 MB limit')
      error.status = 413
      throw error
    }
    chunks.push(chunk)
  }

  if (length === 0) return {}
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!value || Array.isArray(value) || typeof value !== 'object') {
      throw new Error('Expected a JSON object')
    }
    return value
  } catch {
    const error = new Error('Request body must be a valid JSON object')
    error.status = 400
    throw error
  }
}

const csvCell = (value) => {
  const text = value == null ? '' : String(value)
  return `"${text.replaceAll('"', '""')}"`
}

const sendCsv = (response, filename, records) => {
  if (records.length === 0) {
    response.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    })
    response.end('')
    return
  }

  const columns = [...new Set(records.flatMap((record) => Object.keys(record)))]
  const lines = [
    columns.map(csvCell).join(','),
    ...records.map((record) => columns.map((column) => csvCell(record[column])).join(',')),
  ]
  response.writeHead(200, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${filename}"`,
  })
  response.end(lines.join('\r\n'))
}

const getDashboard = async () => {
  const [distributions, consumption, inspections, usageLogs] = await Promise.all([
    getRecords('distributions'),
    getRecords('consumption'),
    getRecords('inspections'),
    getRecords('usage-logs'),
  ])
  const totalAllocatedLitres = distributions.reduce(
    (total, item) => total + Number(item.allocatedLitres || 0),
    0,
  )
  const totalConsumedLitres = consumption.reduce(
    (total, item) => total + Number(item.litres || 0),
    0,
  )

  return {
    activeZones: distributions.filter((item) => item.status !== 'Inactive').length,
    totalAllocatedLitres,
    totalConsumedLitres,
    openInspections: inspections.filter((item) => item.status !== 'Completed').length,
    recentUsageLogs: usageLogs.slice(0, 5),
  }
}

const handleRequest = async (request, response) => {
  const origin = request.headers.origin
  if (isAllowedOrigin(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Vary', 'Origin')
  }
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (request.method === 'OPTIONS') {
    response.writeHead(204)
    response.end()
    return
  }

  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`)
  const segments = url.pathname.split('/').filter(Boolean)

  if (request.method === 'GET' && url.pathname === '/api/health') {
    sendJson(response, 200, { status: 'ok', database: 'connected' })
    return
  }

  if (
    await handleAuthRequest(request, response, url.pathname, {
      sendJson,
      readJsonBody,
    })
  ) {
    return
  }

  if (
    url.pathname.startsWith('/api/') &&
    !authenticateRequest(request.headers.authorization)
  ) {
    sendJson(response, 401, { error: 'A valid bearer token is required' })
    return
  }

  if (request.method === 'GET' && url.pathname === '/api/dashboard') {
    sendJson(response, 200, await getDashboard())
    return
  }

  if (request.method === 'GET' && url.pathname === '/api/profile') {
    const profile = await Record.findOne({ _id: 'profile', resource: 'profile' }).lean()
    if (!profile) {
      sendJson(response, 404, { error: 'Profile not found' })
      return
    }
    sendJson(response, 200, profile.data)
    return
  }

  if (request.method === 'PATCH' && url.pathname === '/api/profile') {
    const changes = await readJsonBody(request)
    const profile = await Record.findOne({ _id: 'profile', resource: 'profile' }).lean()
    if (!profile) {
      sendJson(response, 404, { error: 'Profile not found' })
      return
    }
    const updatedProfile = { ...profile.data, ...changes }
    await Record.updateOne(
      { _id: 'profile', resource: 'profile' },
      { $set: { data: updatedProfile } },
    )
    sendJson(response, 200, updatedProfile)
    return
  }

  if (request.method === 'GET' && url.pathname === '/api/reports/download.csv') {
    const [consumption, usageLogs, inspections] = await Promise.all([
      getRecords('consumption'),
      getRecords('usage-logs'),
      getRecords('inspections'),
    ])
    sendCsv(response, 'aquagrid-report.csv', [
      ...consumption.map((record) => ({ recordType: 'consumption', ...record })),
      ...usageLogs.map((record) => ({ recordType: 'usage-log', ...record })),
      ...inspections.map((record) => ({ recordType: 'inspection', ...record })),
    ])
    return
  }

  if (
    request.method === 'GET' &&
    segments.length === 4 &&
    segments[0] === 'api' &&
    segments[1] === 'bills' &&
    segments[3] === 'download.csv'
  ) {
    const bill = await Record.findOne({ _id: segments[2], resource: 'bills' }).lean()
    if (!bill) {
      sendJson(response, 404, { error: 'Bill not found' })
      return
    }
    sendCsv(response, `${bill.data.id}.csv`, [bill.data])
    return
  }

  if (
    segments[0] !== 'api' ||
    !resources.has(segments[1]) ||
    segments.length > 3
  ) {
    sendJson(response, 404, { error: 'API route not found' })
    return
  }

  const [, resource, id] = segments

  if (!id && request.method === 'GET') {
    sendJson(response, 200, await getRecords(resource))
    return
  }

  if (!id && request.method === 'POST') {
    const body = await readJsonBody(request)
    const record = { ...body, id: randomUUID(), createdAt: new Date().toISOString() }
    const lastRecord = await Record.findOne({ resource })
      .sort({ position: -1 })
      .select({ position: 1 })
      .lean()
    await Record.create({
      _id: record.id,
      resource,
      position: (lastRecord?.position ?? -1) + 1,
      data: record,
    })
    sendJson(response, 201, record)
    return
  }

  if (id) {
    const storedRecord = await Record.findOne({ _id: id, resource }).lean()
    if (!storedRecord) {
      sendJson(response, 404, { error: 'Record not found' })
      return
    }

    if (request.method === 'GET') {
      sendJson(response, 200, storedRecord.data)
      return
    }

    if (request.method === 'PATCH') {
      const changes = await readJsonBody(request)
      const updatedRecord = {
        ...storedRecord.data,
        ...changes,
        id: storedRecord.data.id,
        updatedAt: new Date().toISOString(),
      }
      await Record.updateOne({ _id: id, resource }, { $set: { data: updatedRecord } })
      sendJson(response, 200, updatedRecord)
      return
    }

    if (request.method === 'DELETE') {
      const removed = await Record.findOneAndDelete({ _id: id, resource }).lean()
      if (!removed) {
        sendJson(response, 404, { error: 'Record not found' })
        return
      }
      sendJson(response, 200, removed.data)
      return
    }
  }

  response.setHeader('Allow', 'GET, POST, PATCH, DELETE')
  sendJson(response, 405, { error: 'Method not allowed' })
}

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error('API request failed:', error)
    if (!response.headersSent) {
      sendJson(response, error.status || 500, {
        error: error.status ? error.message : 'Internal server error',
      })
    } else {
      response.destroy(error)
    }
  })
})

server.listen(port, () => {
  console.log(`AquaGrid API listening on http://localhost:${port}`)
})

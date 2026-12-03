import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { AppState } from './models/AppState.js'
import { Record, recordResources } from './models/Record.js'
import { User } from './models/User.js'

const backendDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const seedDataPath = path.join(backendDirectory, 'data.json')
const legacyUsersPath = path.join(backendDirectory, 'users.json')
const bootstrapId = 'json-bootstrap-v1'

export const connectDatabase = async () => {
  const uri =
    process.env.MONGODB_URI ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'mongodb://127.0.0.1:27017/aquagrid')

  if (!uri) {
    throw new Error('MONGODB_URI must be set before starting the API in production')
  }

  await mongoose.connect(uri)
  console.log('Connected to MongoDB.')
}

const loadLegacyUsers = async () => {
  try {
    const contents = await readFile(legacyUsersPath, 'utf8')
    const users = JSON.parse(contents)
    if (!Array.isArray(users)) {
      throw new Error('backend/users.json must contain a JSON array')
    }
    return users
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

const seedRecords = async () => {
  const contents = await readFile(seedDataPath, 'utf8')
  const seedData = JSON.parse(contents)
  const operations = []

  for (const resource of recordResources) {
    if (resource === 'profile') {
      if (!seedData.profile || typeof seedData.profile !== 'object') {
        throw new Error('backend/data.json must contain a profile object')
      }
      operations.push({
        updateOne: {
          filter: { _id: 'profile' },
          update: {
            $setOnInsert: {
              resource,
              position: 0,
              data: seedData.profile,
            },
          },
          upsert: true,
        },
      })
      continue
    }

    const records = seedData[resource]
    if (!Array.isArray(records)) {
      throw new Error(`backend/data.json must contain an array for "${resource}"`)
    }

    records.forEach((data, position) => {
      if (!data || typeof data.id !== 'string') {
        throw new Error(`Every "${resource}" seed record must have a string id`)
      }
      operations.push({
        updateOne: {
          filter: { _id: data.id },
          update: {
            $setOnInsert: {
              resource,
              position,
              data,
            },
          },
          upsert: true,
        },
      })
    })
  }

  if (operations.length > 0) {
    await Record.bulkWrite(operations, { ordered: true })
  }
}

const migrateLegacyUsers = async () => {
  const users = await loadLegacyUsers()
  if (users.length === 0) return

  const operations = users.map((user) => {
    if (
      typeof user.id !== 'string' ||
      typeof user.name !== 'string' ||
      typeof user.email !== 'string' ||
      typeof user.passwordHash !== 'string' ||
      typeof user.createdAt !== 'string'
    ) {
      throw new Error('Every user in backend/users.json must have id, name, email, passwordHash, and createdAt')
    }

    return {
      updateOne: {
        filter: { email: user.email.toLowerCase() },
        update: {
          $setOnInsert: {
            _id: user.id,
            name: user.name,
            email: user.email.toLowerCase(),
            passwordHash: user.passwordHash,
            createdAt: user.createdAt,
          },
        },
        upsert: true,
      },
    }
  })

  await User.bulkWrite(operations, { ordered: true })
}

export const initializeDatabase = async () => {
  await Promise.all([Record.init(), User.init(), AppState.init()])
  if (await AppState.exists({ _id: bootstrapId })) return

  if ((await Record.countDocuments()) === 0) {
    await seedRecords()
  }
  await migrateLegacyUsers()
  await AppState.updateOne(
    { _id: bootstrapId },
    { $setOnInsert: { completedAt: new Date().toISOString() } },
    { upsert: true },
  )
}

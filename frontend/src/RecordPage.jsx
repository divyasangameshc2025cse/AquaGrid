import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest, apiUrl, useApiData } from './api'
import Page from './Page'

const label = (name) => name.replace(/([A-Z])/g, ' $1')
const inputType = (name) => name === 'date' || name === 'dueDate'
  ? 'date'
  : /litres|amount/i.test(name) ? 'number' : 'text'

export const RecordPage = ({ resource, title, fields }) => {
  const { data: records, error, reload } = useApiData(`/${resource}`)
  const [values, setValues] = useState({})
  const [message, setMessage] = useState('')

  const addRecord = async (event) => {
    event.preventDefault()
    const record = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        key,
        inputType(key) === 'number' ? Number(value) : value,
      ]),
    )

    try {
      await apiRequest(`/${resource}`, {
        method: 'POST',
        body: JSON.stringify(record),
      })
      setValues({})
      setMessage('Record added.')
      reload()
    } catch (requestError) {
      setMessage(requestError.message)
    }
  }

  return (
    <Page title={title}>
      {error && <p className="mb-3 text-red-700">{error}</p>}
      <form onSubmit={addRecord} className="mb-5 flex flex-wrap gap-2 rounded border bg-white p-4">
        {fields.map((name) => (
          <input
            key={name}
            required
            type={inputType(name)}
            placeholder={label(name)}
            value={values[name] || ''}
            onChange={(event) => setValues({ ...values, [name]: event.target.value })}
            className="min-w-36 rounded border px-2 py-1"
          />
        ))}
        <button className="rounded bg-cyan-800 px-3 py-1 text-white">Add</button>
        {message && <span className="self-center text-sm">{message}</span>}
      </form>

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-200">
            <tr>
              {fields.map((name) => <th key={name} className="p-3">{label(name)}</th>)}
              {['distributions', 'bills'].includes(resource) && <th className="p-3">Action</th>}
            </tr>
          </thead>
          <tbody>
            {(records || []).map((record) => (
              <tr key={record.id} className="border-t">
                {fields.map((name) => <td key={name} className="p-3">{record[name]}</td>)}
                {resource === 'bills' && (
                  <td className="p-3">
                    <a className="text-cyan-800 underline" href={apiUrl(`/bills/${record.id}/download.csv`)}>Download</a>
                  </td>
                )}
                {resource === 'distributions' && (
                  <td className="p-3">
                    <Link className="text-cyan-800 underline" to={`/distributions/${record.id}`}>Details</Link>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  )
}

export const RecordDetail = ({ resource, title }) => {
  const { id } = useParams()
  const { data, error } = useApiData(`/${resource}/${id}`)

  return (
    <Page title={title}>
      {error && <p className="text-red-700">{error}</p>}
      {data && <pre className="overflow-auto rounded border bg-white p-4">{JSON.stringify(data, null, 2)}</pre>}
      <Link className="mt-4 inline-block text-cyan-800 underline" to={`/${resource}`}>Back</Link>
    </Page>
  )
}

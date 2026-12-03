import { useEffect, useState } from 'react'
import { apiRequest } from './api'

const Profile = () => {
  const [profile, setProfile] = useState({})
  const [message, setMessage] = useState('')

  useEffect(() => {
    apiRequest('/profile')
      .then(setProfile)
      .catch((error) => setMessage(error.message))
  }, [])

  const save = async (event) => {
    event.preventDefault()
    try {
      await apiRequest('/profile', {
        method: 'PATCH',
        body: JSON.stringify(profile),
      })
      setMessage('Profile saved.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Profile</h1>
      <form onSubmit={save} className="grid max-w-lg gap-3 rounded border bg-white p-4">
        {['name', 'email', 'role', 'organization'].map((field) => (
          <label key={field} className="grid gap-1">
            {field}
            <input
              required
              value={profile[field] || ''}
              onChange={(event) => setProfile({ ...profile, [field]: event.target.value })}
              className="rounded border p-2"
            />
          </label>
        ))}
        <button className="rounded bg-cyan-800 p-2 text-white">Save profile</button>
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  )
}

export default Profile

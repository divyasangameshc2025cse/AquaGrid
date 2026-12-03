import { useEffect, useState } from 'react'

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
const TOKEN_KEY = 'aquagrid_token'

export const apiUrl = (path) => {
  return `${API_BASE}${path}`
}

export const saveAuthToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const getAuthToken = () => localStorage.getItem(TOKEN_KEY)
export const clearAuthToken = () => localStorage.removeItem(TOKEN_KEY)

export const apiRequest = async (path, options = {}) => {
  const token = getAuthToken()
  let response
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Cannot reach the AquaGrid API. Start it from the backend folder with `npm run dev`.')
  }

  if (!response.ok) {
    const result = await response.json().catch(() => ({}))
    throw new Error(result.error || `Request failed (${response.status})`)
  }

  if (response.status === 204) return null
  return response.json()
}

export const useApiData = (path) => {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    apiRequest(path)
      .then((result) => {
        setData(result)
        setError('')
      })
      .catch((requestError) => setError(requestError.message))
  }, [path, version])

  return { data, error, reload: () => setVersion((current) => current + 1) }
}

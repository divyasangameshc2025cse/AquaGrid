import jwt from 'jsonwebtoken'

export const authenticateRequest = (authorization) => {
  if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) {
    return null
  }

  try {
    const payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET)
    return typeof payload === 'object' && typeof payload.sub === 'string'
      ? payload.sub
      : null
  } catch {
    return null
  }
}

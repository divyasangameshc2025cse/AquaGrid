import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { createUser, findUserByEmail } from '../models/User.js'
import { loginSchema, signupSchema } from '../validation/auth.js'

const publicUser = ({ id, name, email, createdAt }) => ({
  id,
  name,
  email,
  createdAt,
})

const validationDetails = (issues) =>
  issues.map(({ path, message }) => ({ field: path.join('.'), message }))

const sendToken = (response, status, user, sendJson) => {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  })
  sendJson(response, status, { token, user: publicUser(user) })
}

export const handleAuthRequest = async (request, response, pathname, helpers) => {
  const { sendJson, readJsonBody } = helpers
  const isSignup = pathname === '/api/auth/signup'
  const isLogin = pathname === '/api/auth/login'
  if (!isSignup && !isLogin) return false

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    sendJson(response, 405, { error: 'Method not allowed' })
    return true
  }

  const body = await readJsonBody(request)
  const schema = isSignup ? signupSchema : loginSchema
  const result = schema.safeParse(body)
  if (!result.success) {
    sendJson(response, 400, {
      error: 'Validation failed',
      details: validationDetails(result.error.issues),
    })
    return true
  }

  if (isSignup) {
    const { name, email, password } = result.data
    const user = await createUser({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
    })
    sendToken(response, 201, user, sendJson)
    return true
  }

  const { email, password } = result.data
  const user = await findUserByEmail(email)
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    sendJson(response, 401, { error: 'Invalid email or password' })
    return true
  }

  sendToken(response, 200, user, sendJson)
  return true
}

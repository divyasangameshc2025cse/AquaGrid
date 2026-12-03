import 'dotenv/config'
import { randomBytes } from 'node:crypto'
import { connectDatabase, initializeDatabase } from './src/database.js'

if (!process.env.JWT_SECRET && process.env.NODE_ENV !== 'production') {
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  console.warn('JWT_SECRET not set; using a temporary local development secret.')
}

await connectDatabase()
await initializeDatabase()
await import('./src/server.js')

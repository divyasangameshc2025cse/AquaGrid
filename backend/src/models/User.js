import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    createdAt: { type: String, required: true },
  },
  {
    collection: 'users',
    versionKey: false,
  },
)

export const User = mongoose.models.User || mongoose.model('User', userSchema)

const toUser = (user) =>
  user
    ? {
        id: user._id,
        name: user.name,
        email: user.email,
        passwordHash: user.passwordHash,
        createdAt: user.createdAt,
      }
    : null

export const findUserByEmail = async (email) => {
  const user = await User.findOne({ email }).lean()
  return toUser(user)
}

export const createUser = async ({ name, email, passwordHash }) => {
  try {
    const user = await User.create({
      _id: randomUUID(),
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    })
    return toUser(user)
  } catch (error) {
    if (error.code === 11000) {
      const conflict = new Error('An account with this email already exists')
      conflict.status = 409
      throw conflict
    }

    throw error
  }
}

import mongoose from 'mongoose'

const appStateSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    completedAt: { type: String, required: true },
  },
  {
    collection: 'app_state',
    versionKey: false,
  },
)

export const AppState =
  mongoose.models.AppState || mongoose.model('AppState', appStateSchema)

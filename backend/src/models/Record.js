import mongoose from 'mongoose'

export const recordResources = [
  'distributions',
  'consumption',
  'usage-logs',
  'inspections',
  'bills',
  'profile',
]

const recordSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    resource: { type: String, enum: recordResources, required: true },
    position: { type: Number, required: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  {
    collection: 'records',
    versionKey: false,
  },
)

recordSchema.index({ resource: 1, position: 1 })

export const Record = mongoose.models.Record || mongoose.model('Record', recordSchema)

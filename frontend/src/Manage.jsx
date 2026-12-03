import { RecordPage } from './RecordPage'

const Manage = () => {
  return (
    <RecordPage
      resource="inspections"
      title="Maintenance and inspections"
      fields={['date', 'location', 'type', 'status', 'assignedTo']}
    />
  )
}

export default Manage
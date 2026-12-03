import { RecordPage } from './RecordPage'

const Usage = () => {
  return (
    <RecordPage
      resource="usage-logs"
      title="Usage logs"
      fields={['date', 'meterId', 'zone', 'readingLitres', 'note']}
    />
  )
}

export default Usage
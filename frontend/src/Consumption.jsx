import { RecordPage } from './RecordPage'

const Consumption = () => {
  return (
    <RecordPage
      resource="consumption"
      title="Water consumption"
      fields={['date', 'zone', 'household', 'litres']}
    />
  )
}

export default Consumption

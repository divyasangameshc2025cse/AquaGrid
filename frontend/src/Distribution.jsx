import { RecordDetail, RecordPage } from './RecordPage'

const fields = ['zone', 'location', 'dailyLimitLitres', 'allocatedLitres', 'status']

const Distribution = () => {
  return <RecordPage resource="distributions" title="Water distribution" fields={fields} />
}

export const DistributionDetail = () => {
  return <RecordDetail resource="distributions" title="District details" />
}

export default Distribution
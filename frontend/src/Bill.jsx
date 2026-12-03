import { RecordDetail, RecordPage } from './RecordPage'

const fields = ['account', 'customer', 'period', 'usageLitres', 'amount', 'dueDate', 'status']

const Bill = () => {
  return <RecordPage resource="bills" title="Water bills" fields={fields} />
}

export const BillDetail = () => {
  return <RecordDetail resource="bills" title="Bill details" />
}

export default Bill
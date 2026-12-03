import { apiUrl } from './api'
import Page from './Page'

const Report = () => {
  return (
    <Page title="Download report">
      <a className="rounded bg-cyan-800 px-3 py-2 text-white" href={apiUrl('/reports/download.csv')}>
        Download CSV
      </a>
    </Page>
  )
}

export default Report
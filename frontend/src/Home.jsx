import { Link } from 'react-router-dom'
import Page from './Page'

const Home = () => {
  return (
    <Page title="Welcome to AquaGrid">
      <p className="mb-4">Manage water supply, consumption, inspections, and bills.</p>
      <Link className="text-cyan-800 underline" to="/dashboard">Open dashboard</Link>
    </Page>
  )
}

export default Home
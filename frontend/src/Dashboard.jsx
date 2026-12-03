import { useApiData } from './api'
import Page from './Page'

const Dashboard = () => {
  const { data, error } = useApiData('/dashboard')
  const stats = [
    ['Active districts', data?.activeZones],
    ['Water allocated (L)', data?.totalAllocatedLitres],
    ['Water consumed (L)', data?.totalConsumedLitres],
    ['Open inspections', data?.openInspections],
  ]

  return (
    <Page title="Dashboard">
      {error && <p className="mb-3 text-red-700">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([name, value]) => (
          <div key={name} className="rounded border bg-white p-4">
            <p className="text-sm text-slate-600">{name}</p>
            <p className="mt-2 text-2xl font-bold">{value ?? '—'}</p>
          </div>
        ))}
      </div>
    </Page>
  )
}

export default Dashboard
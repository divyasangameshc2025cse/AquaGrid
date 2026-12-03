import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import { clearAuthToken, getAuthToken } from './api'
import Profile from './Profile'
import Login from './Login'
import Home from './Home'
import Dashboard from './Dashboard'
import Distribution, { DistributionDetail } from './Distribution'
import Consumption from './Consumption'
import Usage from './Usage'
import Manage from './Manage'
import Report from './Report'
import Bill, { BillDetail } from './Bill'

const links = [
  ['Home', '/home'],
  ['Dashboard', '/dashboard'],
  ['Distribution', '/distributions'],
  ['Consumption', '/consumption'],
  ['Usage logs', '/usage-logs'],
  ['Inspections', '/inspections'],
  ['Reports', '/reports'],
  ['Bills', '/bills'],
  ['Profile', '/profile'],
]

const Layout = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-cyan-800 px-5 py-4 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 flex items-center justify-between">
            <Link to="/dashboard" className="text-xl font-bold">AquaGrid</Link>
            <button
              type="button"
              className="text-sm underline"
              onClick={() => {
                clearAuthToken()
                navigate('/login')
              }}
            >
              Sign out
            </button>
          </div>
          <nav className="flex flex-wrap gap-2">
            {links.map(([label, path]) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `rounded px-2 py-1 text-sm ${isActive ? 'bg-white text-cyan-900' : 'hover:bg-cyan-700'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-5">
        <Outlet />
      </main>
    </div>
  )
}

const RequireAuth = () =>
  getAuthToken() ? <Layout /> : <Navigate to="/login" replace />

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="home" element={<Home />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="distributions" element={<Distribution />} />
          <Route path="distributions/:id" element={<DistributionDetail />} />
          <Route path="consumption" element={<Consumption />} />
          <Route path="usage-logs" element={<Usage />} />
          <Route path="inspections" element={<Manage />} />
          <Route path="reports" element={<Report />} />
          <Route path="bills" element={<Bill />} />
          <Route path="bills/:id" element={<BillDetail />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

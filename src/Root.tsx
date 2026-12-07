import { Suspense, lazy, useEffect, useState } from 'react'
import App from './App'
import { Loader } from './components/Loader/Loader'

const AdminApp = lazy(() => import('./admin/AdminApp'))

const isAdminRoute = () => window.location.hash.startsWith('#/admin')

export default function Root() {
  const [admin, setAdmin] = useState(isAdminRoute)

  useEffect(() => {
    const onHashChange = () => setAdmin(isAdminRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return admin ? (
    <Suspense fallback={<Loader />}>
      <AdminApp />
    </Suspense>
  ) : (
    <App />
  )
}

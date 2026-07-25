import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import Layout from './components/Layout/Layout'
import Login from './pages/Login/Login'
import PollList from './pages/PollList/PollList'
import PollDetail from './pages/PollDetail/PollDetail'
import CreatePoll from './pages/CreatePoll/CreatePoll'
import Profile from './pages/Profile/Profile'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user)
  if (user?.role !== 'admin') return <Navigate to="/polls" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/polls" replace />} />
          <Route path="polls" element={<PollList />} />
          <Route path="polls/:id" element={<PollDetail />} />
          <Route path="polls/create" element={<AdminRoute><CreatePoll /></AdminRoute>} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

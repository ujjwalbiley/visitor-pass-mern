import './App.css'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Appointments from './pages/Appointments'
import Scanner from './pages/Scanner'
import Dashboard from './pages/Dashboard'

const Protected = ({ roles, children }) => {
  const { user } = useAuth()
  if (!user) return <Navigate to='/login' />
  if (roles && !roles.includes(user.role)) return <p className='page error'>Access denied for your role.</p>
  return children
}

const Nav = () => {
  const { user, logout } = useAuth()
  if (!user) return null
  return (
    <nav className='navbar'>
      <span className='brand'>Visitor Pass</span>
      <Link to='/appointments'>Appointments</Link>
      {['security', 'admin'].includes(user.role) && <Link to='/scanner'>Scanner</Link>}
      {['security', 'admin'].includes(user.role) && <Link to='/dashboard'>Dashboard</Link>}
      <span className='user-info'>{user.name} · {user.role}</span>
      <button onClick={logout}>Logout</button>
    </nav>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <div className='page'>
          <Routes>
            <Route path='/login' element={<Login />} />
            <Route path='/register' element={<Register />} />
            <Route path='/appointments' element={<Protected><Appointments /></Protected>} />
            <Route path='/scanner' element={<Protected roles={['security', 'admin']}><Scanner /></Protected>} />
            <Route path='/dashboard' element={<Protected roles={['security', 'admin']}><Dashboard /></Protected>} />
            <Route path='*' element={<Navigate to='/appointments' />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
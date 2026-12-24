import { createContext, useContext, useState } from 'react'

const AuthCtx = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('vp_user') || 'null'))

  const login = (data) => {
    const value = { ...data.user, token: data.token }
    localStorage.setItem('vp_user', JSON.stringify(value))
    setUser(value)
  }

  const logout = () => {
    localStorage.removeItem('vp_user')
    setUser(null)
  }

  return <AuthCtx.Provider value={{ user, login, logout }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
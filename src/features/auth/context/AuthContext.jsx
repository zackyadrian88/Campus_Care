import React, { createContext, useContext, useState, useEffect } from 'react'
import { DEFAULT_USERS } from '../data/defaultUsers'
import {
  loadUsers,
  saveUsers,
  loadSessionUser,
  saveSessionUser,
  clearSessionUser
} from '../services/authStorage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadUsers(DEFAULT_USERS))
  const [user, setUser] = useState(() => loadSessionUser())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    saveSessionUser(user)
  }, [user])

  useEffect(() => {
    saveUsers(users)
  }, [users])

  const login = async (email, password, requiredRole = null) => {
    setLoading(true)
    setError(null)
    try {
      const normalizedEmail = email.trim().toLowerCase()

      if (requiredRole === 'admin' || normalizedEmail.includes('admin')) {
        const adminUser = users.find(u => u.role === 'admin') || DEFAULT_USERS.find(u => u.role === 'admin')
        setUser(adminUser)
        return { success: true, user: adminUser }
      }

      const matched = users.find(u => u.email.toLowerCase() === normalizedEmail)
      const loggedUser = matched || {
        id: `user-${Date.now()}`,
        email: normalizedEmail,
        full_name: normalizedEmail.split('@')[0].replace('.', ' '),
        role: 'user',
        gender: 'Laki-Laki',
        phone: '0812345678',
        avatar: '',
        password
      }

      setUser(loggedUser)
      return { success: true, user: loggedUser }
    } catch (err) {
      setError(err.message || 'Login gagal')
      return { success: false, error: err.message || 'Login gagal' }
    } finally {
      setLoading(false)
    }
  }

  const register = async (formData) => {
    setLoading(true)
    setError(null)
    try {
      const newUser = {
        id: `user-${Date.now()}`,
        email: formData.email.trim().toLowerCase(),
        full_name: formData.fullName.trim(),
        role: 'user',
        gender: formData.gender || 'Laki-Laki',
        phone: formData.phone || '',
        avatar: '',
        password: formData.password
      }

      setUsers(prev => [...prev, newUser])
      setUser(newUser)
      return { success: true, user: newUser }
    } catch (err) {
      setError(err.message || 'Pendaftaran gagal')
      return { success: false, error: err.message || 'Pendaftaran gagal' }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    clearSessionUser()
  }

  const switchDemoUser = (targetId) => {
    const found = users.find(u => u.id === targetId) || DEFAULT_USERS.find(u => u.id === targetId)
    if (found) {
      setUser(found)
    }
  }

  const updateProfile = (data) => {
    const targetId = user?.id
    setUser(prev => {
      const updated = { ...prev, ...data }
      saveSessionUser(updated)
      return updated
    })

    setUsers(prev => prev.map(u => (u.id === targetId ? { ...u, ...data } : u)))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        switchDemoUser,
        updateProfile,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import {
  fetchProfileWithFallback,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  updateUserProfile
} from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (active && session?.user) {
          const profile = await fetchProfileWithFallback(session.user)
          if (active) setUser(profile)
        }
      } catch (err) {
        console.error('Failed to restore Supabase session', err)
      } finally {
        if (active) setLoading(false)
      }
    }

    initSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        if (active) setUser(null)
        return
      }
      fetchProfileWithFallback(session.user)
        .then(profile => {
          if (active) setUser(profile)
        })
        .catch(err => console.error('Auth state sync error', err))
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const login = async (email, password, requiredRole = null) => {
    setError(null)
    try {
      const profile = await signInWithEmail(email, password, requiredRole)
      setUser(profile)
      return { success: true, user: profile }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    }
  }

  const register = async (formData) => {
    setError(null)
    try {
      const result = await signUpWithEmail(formData)
      if (result.user) {
        setUser(result.user)
      }
      return {
        success: true,
        user: result.user,
        needsEmailConfirmation: result.needsEmailConfirmation
      }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    }
  }

  const logout = async () => {
    try {
      await signOutUser()
    } finally {
      setUser(null)
    }
  }

  const updateProfile = async (data) => {
    if (!user) throw new Error('Sesi pengguna tidak ditemukan.')
    const updatedUser = await updateUserProfile(user, data)
    setUser(updatedUser)
    return updatedUser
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

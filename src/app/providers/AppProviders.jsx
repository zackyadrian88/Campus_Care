import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../../features/auth/context/AuthContext'
import { ComplaintProvider } from '../../features/complaints/context/ComplaintContext'

export default function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ComplaintProvider>
          {children}
        </ComplaintProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

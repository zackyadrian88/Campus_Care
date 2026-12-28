import React from 'react'
import Navbar from './Navbar'

export default function MainLayout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="app-main-content">
        {children}
      </main>
    </div>
  )
}

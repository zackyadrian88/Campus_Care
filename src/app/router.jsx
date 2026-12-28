import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './guards/ProtectedRoute'
import Landing from '../features/landing/pages/Landing'
import Login from '../features/auth/pages/Login'
import Register from '../features/auth/pages/Register'
import StudentDashboard from '../features/dashboard/pages/StudentDashboard'
import AdminDashboard from '../features/dashboard/pages/AdminDashboard'
import CreateComplaint from '../features/complaints/pages/CreateComplaint'
import MyComplaints from '../features/complaints/pages/MyComplaints'
import ComplaintDetail from '../features/complaints/pages/ComplaintDetail'
import Profile from '../features/profile/pages/Profile'

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/user"
        element={(
          <ProtectedRoute requiredRole="user">
            <StudentDashboard />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/user/create-complaint"
        element={(
          <ProtectedRoute requiredRole="user">
            <CreateComplaint />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/user/my-complaints"
        element={(
          <ProtectedRoute requiredRole="user">
            <MyComplaints />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/user/profile"
        element={(
          <ProtectedRoute requiredRole="user">
            <Profile />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/user/complaint/:id"
        element={(
          <ProtectedRoute requiredRole="user">
            <ComplaintDetail />
          </ProtectedRoute>
        )}
      />

      <Route
        path="/admin"
        element={(
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        )}
      />
      <Route path="/admin/complaints" element={<Navigate to="/admin" replace />} />
      <Route
        path="/admin/complaint/:id"
        element={(
          <ProtectedRoute requiredRole="admin">
            <ComplaintDetail />
          </ProtectedRoute>
        )}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

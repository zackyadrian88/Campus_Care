import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { useAuth } from '../../auth/context/AuthContext'
import {
  fetchComplaints,
  fetchUserCount,
  createComplaintInDb,
  updateComplaintStatusInDb,
  saveAdminResponseInDb,
  fetchNotifications,
  markNotificationReadInDb,
  markAllNotificationsReadInDb
} from '../services/complaintService'

const ComplaintContext = createContext(null)

function upsertById(list, row) {
  const exists = list.some(item => item.id === row.id)
  if (exists) {
    return list.map(item => (item.id === row.id ? row : item))
  }
  return [row, ...list]
}

export function ComplaintProvider({ children }) {
  const { user, isAdmin } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [notifications, setNotifications] = useState([])
  const [userCount, setUserCount] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.id) {
      setComplaints([])
      setNotifications([])
      setUserCount(0)
      return
    }

    let active = true
    setLoading(true)

    const loadAll = async () => {
      try {
        const [compData, notifData, countData] = await Promise.all([
          fetchComplaints(),
          fetchNotifications(user.id),
          isAdmin ? fetchUserCount() : Promise.resolve(0)
        ])
        if (!active) return
        setComplaints(compData)
        setNotifications(notifData)
        setUserCount(countData)
      } catch (err) {
        console.error('Failed to load complaints data', err)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAll()

    const complaintsChannel = supabase
      .channel('public-complaints-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'complaints' },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            setComplaints(prev => upsertById(prev, payload.new))
          } else if (payload.eventType === 'DELETE') {
            setComplaints(prev => prev.filter(item => item.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    const notificationsChannel = supabase
      .channel(`public-notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            setNotifications(prev => upsertById(prev, payload.new).slice(0, 20))
          } else if (payload.eventType === 'DELETE') {
            setNotifications(prev => prev.filter(item => item.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(complaintsChannel)
      supabase.removeChannel(notificationsChannel)
    }
  }, [user?.id, isAdmin])

  const addComplaint = async (data, reporterUser, photoFile = null) => {
    const newComplaint = await createComplaintInDb(data, reporterUser || user, photoFile)
    setComplaints(prev => upsertById(prev, newComplaint))
    return newComplaint
  }

  const updateComplaintStatus = async (complaintId, newStatus) => {
    const target = complaints.find(c => c.id === complaintId)
    if (!target) throw new Error('Pengaduan tidak ditemukan.')
    const updated = await updateComplaintStatusInDb(target, newStatus)
    setComplaints(prev => upsertById(prev, updated))
    return updated
  }

  const addAdminResponse = async (complaintId, responseText, adminUser) => {
    const updated = await saveAdminResponseInDb(complaintId, responseText, adminUser || user)
    setComplaints(prev => upsertById(prev, updated))
    return updated
  }

  const getComplaintById = useCallback(
    (id) => complaints.find(c => c.id === id || c.complaint_code === id),
    [complaints]
  )

  const markNotificationRead = async (notificationId) => {
    setNotifications(prev =>
      prev.map(item => (item.id === notificationId ? { ...item, is_read: true } : item))
    )
    try {
      await markNotificationReadInDb(notificationId)
    } catch (err) {
      console.error('Failed to mark notification read', err)
    }
  }

  const markAllNotificationsRead = async () => {
    if (!user?.id) return
    setNotifications(prev => prev.map(item => ({ ...item, is_read: true })))
    try {
      await markAllNotificationsReadInDb(user.id)
    } catch (err) {
      console.error('Failed to mark all notifications read', err)
    }
  }

  const unreadCount = notifications.filter(item => !item.is_read).length

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        notifications,
        unreadCount,
        userCount,
        loading,
        addComplaint,
        updateComplaintStatus,
        addAdminResponse,
        getComplaintById,
        markNotificationRead,
        markAllNotificationsRead
      }}
    >
      {children}
    </ComplaintContext.Provider>
  )
}

export function useComplaints() {
  const context = useContext(ComplaintContext)
  if (!context) {
    throw new Error('useComplaints must be used within a ComplaintProvider')
  }
  return context
}

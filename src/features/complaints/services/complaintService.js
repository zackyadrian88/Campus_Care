import { supabase } from '../../../shared/lib/supabase'
import { uploadMediaFile } from '../../../shared/lib/imageFile'

export async function fetchComplaints() {
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message || 'Gagal memuat daftar pengaduan.')
  return data || []
}

export async function fetchUserCount() {
  const { count, error } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })

  if (error) return 0
  return count || 0
}

export async function createComplaintInDb(data, user, photoFile = null) {
  let uploadedPhotoUrl = ''
  if (photoFile) {
    uploadedPhotoUrl = await uploadMediaFile(photoFile, user.id, 'complaint')
  }

  const nowFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  const payload = {
    user_id: user.id,
    reporter_name: user.full_name || 'Mahasiswa',
    reporter_role: user.role === 'admin' ? 'Admin Sarpras' : 'Mahasiswa',
    title: data.title,
    category: data.category,
    custom_category: data.custom_category || null,
    location: data.location,
    description: data.description,
    photo_url: uploadedPhotoUrl,
    status: 'menunggu',
    status_step: 1,
    timeline: [
      { step: '01', title: 'Laporan diterima', date: nowFormatted, note: 'Menunggu tinjauan Sarpras' },
      { step: '02', title: 'Dalam penanganan', date: null, note: 'Petugas ditugaskan' },
      { step: '03', title: 'Selesai', date: null, note: 'Fasilitas kembali nyaman' }
    ]
  }

  const { data: inserted, error } = await supabase
    .from('complaints')
    .insert(payload)
    .select('*')
    .single()

  if (error) throw new Error(error.message || 'Gagal mengirim pengaduan.')
  return inserted
}

export async function updateComplaintStatusInDb(complaint, newStatus) {
  const stepNumber = newStatus === 'selesai' ? 3 : newStatus === 'diproses' ? 2 : 1
  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  const updatedTimeline = Array.isArray(complaint.timeline)
    ? complaint.timeline.map(step => ({ ...step }))
    : [
        { step: '01', title: 'Laporan diterima', date: today, note: 'Menunggu tinjauan Sarpras' },
        { step: '02', title: 'Dalam penanganan', date: null, note: 'Petugas ditugaskan' },
        { step: '03', title: 'Selesai', date: null, note: 'Fasilitas kembali nyaman' }
      ]

  if (newStatus === 'diproses' && updatedTimeline[1] && !updatedTimeline[1].date) {
    updatedTimeline[1].date = today
    updatedTimeline[1].note = 'Tim teknis ditugaskan meninjau fasilitas'
  } else if (newStatus === 'selesai') {
    if (updatedTimeline[1] && !updatedTimeline[1].date) updatedTimeline[1].date = today
    if (updatedTimeline[2]) {
      updatedTimeline[2].date = today
      updatedTimeline[2].note = 'Fasilitas selesai diperbaiki dan siap digunakan'
    }
  }

  const { data: updated, error } = await supabase
    .from('complaints')
    .update({
      status: newStatus,
      status_step: stepNumber,
      timeline: updatedTimeline,
      updated_at: new Date().toISOString()
    })
    .eq('id', complaint.id)
    .select('*')
    .single()

  if (error) throw new Error(error.message || 'Gagal memperbarui status pengaduan.')
  return updated
}

export async function saveAdminResponseInDb(complaintId, responseText, adminUser) {
  const now = new Date()
  const dateFormatted = `${now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })}, ${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`

  const responseObj = {
    author: adminUser?.full_name || 'Admin Sarpras',
    date: dateFormatted,
    message: responseText
  }

  const { data: updated, error } = await supabase
    .from('complaints')
    .update({
      admin_response: responseObj,
      updated_at: now.toISOString()
    })
    .eq('id', complaintId)
    .select('*')
    .single()

  if (error) throw new Error(error.message || 'Gagal menyimpan tanggapan admin.')
  return updated
}

export async function fetchNotifications(userId) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) return []
  return data || []
}

export async function markNotificationReadInDb(notificationId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)

  if (error) throw new Error(error.message)
}

export async function markAllNotificationsReadInDb(userId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', userId)
    .eq('is_read', false)

  if (error) throw new Error(error.message)
}

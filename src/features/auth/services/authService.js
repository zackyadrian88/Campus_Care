import { supabase } from '../../../shared/lib/supabase'
import { uploadMediaFile } from '../../../shared/lib/imageFile'

export function mapProfile(profileRow, authUser) {
  return {
    id: profileRow?.id || authUser.id,
    email: profileRow?.email || authUser.email,
    full_name: profileRow?.full_name || authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Mahasiswa',
    role: profileRow?.role || 'user',
    gender: profileRow?.gender || 'Laki-Laki',
    phone: profileRow?.phone || '',
    avatar: profileRow?.avatar_url || ''
  }
}

export async function fetchProfileWithFallback(authUser) {
  if (!authUser) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle()

  if (!error && data) {
    return mapProfile(data, authUser)
  }

  // Wait briefly in case the signup trigger has not committed yet
  await new Promise(resolve => setTimeout(resolve, 350))
  const { data: retryData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle()

  return mapProfile(retryData, authUser)
}

function translateAuthError(message) {
  if (!message) return 'Autentikasi gagal. Silakan coba kembali.'
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah, atau akun belum terdaftar.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Cek inbox Anda atau matikan Confirm email di Supabase.'
  }
  if (lower.includes('user already registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.'
  }
  if (lower.includes('email address') && lower.includes('invalid')) {
    return 'Format atau domain email tidak diterima oleh server. Gunakan email aktif seperti @paramadina.ac.id atau @gmail.com.'
  }
  if (lower.includes('rate limit')) {
    return 'Terlalu banyak percobaan pendaftaran dalam waktu singkat. Tunggu beberapa saat atau buat akun uji langsung dari Dashboard Supabase.'
  }
  return message
}

export async function signInWithEmail(email, password, requiredRole = null) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password
  })

  if (error) {
    throw new Error(translateAuthError(error.message))
  }

  const profile = await fetchProfileWithFallback(data.user)

  if (requiredRole === 'admin' && profile.role !== 'admin') {
    await supabase.auth.signOut()
    throw new Error('Akun ini bukan akun Admin Sarpras.')
  }

  return profile
}

export async function signUpWithEmail({ email, password, fullName, gender, phone }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        gender: gender || 'Laki-Laki',
        phone: phone || ''
      }
    }
  })

  if (error) {
    throw new Error(translateAuthError(error.message))
  }

  if (data.user && !data.session) {
    return { user: null, needsEmailConfirmation: true }
  }

  const profile = await fetchProfileWithFallback(data.user)
  return { user: profile, needsEmailConfirmation: false }
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(error.message || 'Gagal keluar dari sesi.')
  }
}

export async function updateUserProfile(currentUser, { full_name, email, gender, phone, avatarFile, removeAvatar }) {
  let nextAvatarUrl = currentUser.avatar || ''

  if (avatarFile) {
    nextAvatarUrl = await uploadMediaFile(avatarFile, currentUser.id, 'avatar')
  } else if (removeAvatar) {
    nextAvatarUrl = ''
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail !== currentUser.email) {
    const { error: emailError } = await supabase.auth.updateUser({ email: normalizedEmail })
    if (emailError) {
      throw new Error(translateAuthError(emailError.message))
    }
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: full_name.trim(),
      email: normalizedEmail,
      gender,
      phone: phone.trim(),
      avatar_url: nextAvatarUrl
    })
    .eq('id', currentUser.id)
    .select('*')
    .single()

  if (error) {
    throw new Error(error.message || 'Gagal memperbarui profil.')
  }

  return mapProfile(data, { id: currentUser.id, email: normalizedEmail })
}

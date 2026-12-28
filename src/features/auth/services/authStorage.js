const USERS_STORAGE_KEY = 'campuscare_users'
const AUTH_USER_STORAGE_KEY = 'campuscare_auth_user'

export function loadUsers(fallbackUsers) {
  const saved = localStorage.getItem(USERS_STORAGE_KEY)
  if (!saved) return fallbackUsers

  try {
    return JSON.parse(saved)
  } catch (err) {
    console.error('Error parsing stored users', err)
    return fallbackUsers
  }
}

export function saveUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

export function loadSessionUser() {
  const saved = localStorage.getItem(AUTH_USER_STORAGE_KEY)
  if (!saved) return null

  try {
    return JSON.parse(saved)
  } catch (err) {
    console.error('Error parsing stored user', err)
    return null
  }
}

export function saveSessionUser(user) {
  if (user) {
    localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(AUTH_USER_STORAGE_KEY)
  }
}

export function clearSessionUser() {
  localStorage.removeItem(AUTH_USER_STORAGE_KEY)
}

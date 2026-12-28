const COMPLAINTS_STORAGE_KEY = 'campuscare_complaints'

export function loadComplaints(fallbackComplaints) {
  const saved = localStorage.getItem(COMPLAINTS_STORAGE_KEY)
  if (!saved) return fallbackComplaints

  try {
    return JSON.parse(saved)
  } catch (err) {
    console.error('Error parsing stored complaints', err)
    return fallbackComplaints
  }
}

export function saveComplaints(complaints) {
  localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify(complaints))
}

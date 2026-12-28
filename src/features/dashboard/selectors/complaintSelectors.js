export function sortComplaintsByNewest(complaints) {
  return [...complaints].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

export function getComplaintStats(complaints) {
  return {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'menunggu').length,
    inProgress: complaints.filter(c => c.status === 'diproses').length,
    completed: complaints.filter(c => c.status === 'selesai').length
  }
}

export function filterComplaints(complaints, { status = 'all', searchQuery = '' } = {}) {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  return complaints.filter(comp => {
    if (status !== 'all' && comp.status !== status) {
      return false
    }

    if (!normalizedQuery) return true

    const matchTitle = comp.title.toLowerCase().includes(normalizedQuery)
    const matchCode = comp.complaint_code.toLowerCase().includes(normalizedQuery)
    const matchReporter = (comp.reporter_name || '').toLowerCase().includes(normalizedQuery)
    const matchLocation = comp.location.toLowerCase().includes(normalizedQuery)

    return matchTitle || matchCode || matchReporter || matchLocation
  })
}

export function paginateItems(items, currentPage, pageSize) {
  const totalPages = Math.ceil(items.length / pageSize) || 1
  const paginatedItems = items.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return {
    items: paginatedItems,
    totalPages
  }
}

export function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 11) return 'Hallo selamat pagi'
  if (hour < 15) return 'Hallo selamat siang'
  if (hour < 18) return 'Hallo selamat sore'
  return 'Hallo selamat malam'
}

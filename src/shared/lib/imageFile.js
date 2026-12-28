const VALID_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function validateImageFile(file, maxSizeMb = 2, typeErrorMessage = null) {
  if (!file) return { valid: true }

  if (!VALID_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: typeErrorMessage || 'Format foto harus berupa JPG, PNG, atau WebP.'
    }
  }

  const maxSizeBytes = maxSizeMb * 1024 * 1024
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `Ukuran foto melebihi batas maksimum (${maxSizeMb} MB).`
    }
  }

  return { valid: true }
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = (error) => reject(error)
  })
}

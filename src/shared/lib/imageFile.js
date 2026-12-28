import { supabase } from './supabase'

const VALID_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const STORAGE_BUCKET = 'campuscare-media'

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

// Resize and compress image before uploading to keep storage usage small
export function compressImageFile(file, maxWidth = 1280, quality = 0.8) {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const scale = img.width > maxWidth ? maxWidth / img.width : 1
      const width = Math.round(img.width * scale)
      const height = Math.round(img.height * scale)

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(file)
        return
      }

      ctx.drawImage(img, 0, 0, width, height)
      const targetType = file.type === 'image/png' ? 'image/webp' : file.type
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file)
            return
          }
          const ext = targetType === 'image/webp' ? 'webp' : 'jpg'
          const baseName = file.name.replace(/\.[^.]+$/, '')
          resolve(new File([blob], `${baseName}.${ext}`, { type: targetType }))
        },
        targetType,
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }

    img.src = objectUrl
  })
}

export async function uploadMediaFile(file, userId, prefix = 'img') {
  const preparedFile = await compressImageFile(file)
  const ext = preparedFile.name.split('.').pop()?.toLowerCase() || 'webp'
  const filePath = `${userId}/${prefix}-${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, preparedFile, {
      contentType: preparedFile.type,
      upsert: true
    })

  if (uploadError) {
    throw new Error(uploadError.message || 'Gagal mengunggah gambar ke storage.')
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath)
  return data.publicUrl
}

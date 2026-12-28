export function generateComplaintCode(existingCount = 0) {
  const codeNum = 260 + existingCount
  return `#CC-${String(codeNum).padStart(4, '0')}`
}

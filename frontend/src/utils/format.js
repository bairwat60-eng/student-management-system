export function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(`${value.slice(0, 10)}T00:00:00`))
}

export function initials(student) {
  return `${student?.firstName?.[0] || ''}${student?.lastName?.[0] || ''}`.toUpperCase() || 'ST'
}

export function fullName(student) {
  return [student?.firstName, student?.lastName].filter(Boolean).join(' ')
}

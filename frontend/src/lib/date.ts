export function formatDateParts(raw: string) {
  const hasTime = /T\d{2}:\d{2}|\d{1,2}:\d{2}/.test(raw)
  let date: Date
  const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (dateOnly)
    date = new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
    )
  else date = new Date(raw)
  if (Number.isNaN(date.getTime())) return { date: raw, time: '' }
  const dateText = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(date)
    .replace('.', '')
  const timeText = hasTime
    ? new Intl.DateTimeFormat('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(date)
    : ''
  return { date: dateText, time: timeText }
}

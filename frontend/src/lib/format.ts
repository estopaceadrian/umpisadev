export function formatCreatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function clampProgress(progress: number) {
  if (Number.isNaN(progress)) return 0;
  return Math.min(1, Math.max(0, progress));
}

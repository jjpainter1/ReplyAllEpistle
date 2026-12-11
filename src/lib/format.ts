export function formatPostDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function chapterLabel(scripture: string): string {
  const match = scripture.trim().match(/^(.+?)\s+(\d+)\b/);
  if (!match) return 'the full chapter';
  return `${match[1]} ${match[2]}`;
}

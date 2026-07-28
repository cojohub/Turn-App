// Compares "now" and `closingTime` (HH:MM[:SS]) as time-of-day within the park's IANA
// timezone, avoiding a full date/timezone library — sufficient for a live countdown
// display. The authoritative expiry check happens server-side (see expire_closed_park_queues).
export function getSecondsUntilParkClose(closingTime: string, timezone: string): number {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const nowSeconds = (get('hour') % 24) * 3600 + get('minute') * 60 + get('second');

  const [closeHour, closeMinute, closeSecond = 0] = closingTime.split(':').map(Number);
  const closeSeconds = closeHour * 3600 + closeMinute * 60 + closeSecond;

  return closeSeconds - nowSeconds;
}

export function formatCountdown(totalSeconds: number): string {
  const seconds = Math.max(0, totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return [hours, minutes, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function formatClosingTime(closingTime: string): string {
  const [hour, minute] = closingTime.split(':').map(Number);
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`;
}

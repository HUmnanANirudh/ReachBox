const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const day = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });

function dayOffset(date: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** "Today, 14:30" · "Tomorrow, 09:00" · "Yesterday, 18:05" · "12 Dec, 10:00" */
export function formatSendTime(iso: string): string {
  const date = new Date(iso);
  const offset = dayOffset(date);
  const label =
    offset === 0
      ? "Today"
      : offset === 1
        ? "Tomorrow"
        : offset === -1
          ? "Yesterday"
          : day.format(date);
  return `${label}, ${time.format(date)}`;
}

export function formatTime(date: Date): string {
  return time.format(date);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count.toLocaleString()} ${count === 1 ? singular : plural}`;
}

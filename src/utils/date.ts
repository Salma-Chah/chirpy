const SECONDS_PER_UNIT: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

/**
 * Date relative en français : « il y a 2 heures », « hier », « il y a 3 jours ».
 * Fonction pure : `now` est un paramètre, donc le résultat ne dépend que des entrées.
 */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const diffSeconds = (new Date(iso).getTime() - now.getTime()) / 1000;

  for (const [unit, seconds] of SECONDS_PER_UNIT) {
    if (Math.abs(diffSeconds) >= seconds) {
      return rtf.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "à l'instant";
}

/** Date complète, pour l'infobulle : « 14/12/2026 09:30 ». */
export function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

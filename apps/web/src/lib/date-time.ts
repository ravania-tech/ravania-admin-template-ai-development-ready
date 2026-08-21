import { TZDate } from "@date-fns/tz";

const DATE = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/;
const LOCAL_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function validTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    return "UTC";
  }
}
export function formatDateOnly(
  value?: string | null,
  locale = "en-GB",
  fallback = "—",
) {
  const match = String(value ?? "").match(DATE);
  if (!match) return fallback;
  const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
  if (
    date.getUTCFullYear() !== +match[1] ||
    date.getUTCMonth() !== +match[2] - 1 ||
    date.getUTCDate() !== +match[3]
  )
    return fallback;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}
export function formatTimestamp(
  value?: string | Date | null,
  options: {
    locale?: string;
    timeZone?: string;
    seconds?: boolean;
    fallback?: string;
  } = {},
) {
  const date = value instanceof Date ? value : new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) return options.fallback ?? "—";
  return new Intl.DateTimeFormat(options.locale ?? "en-GB", {
    dateStyle: "medium",
    timeStyle: options.seconds ? "medium" : "short",
    timeZone: validTimeZone(options.timeZone ?? "UTC"),
  }).format(date);
}
export function toDateInputValue(value?: string | null) {
  const match = String(value ?? "").match(DATE);
  const result = match ? `${match[1]}-${match[2]}-${match[3]}` : "";
  return result && formatDateOnly(result) !== "—" ? result : "";
}
export function toDateTimeInputValue(value?: string | null, timeZone = "UTC") {
  const date = new Date(String(value ?? ""));
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: validTimeZone(timeZone),
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
}
export function dateTimeInputToRFC3339(value: string, timeZone = "UTC") {
  const match = value.match(LOCAL_DATE_TIME);
  if (!match) return null;
  try {
    const [year, month, day, hour, minute] = match.slice(1).map(Number);
    const date = new TZDate(
      year,
      month - 1,
      day,
      hour,
      minute,
      validTimeZone(timeZone),
    );
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day ||
      date.getHours() !== hour ||
      date.getMinutes() !== minute
    )
      return null;
    return date.toISOString();
  } catch {
    return null;
  }
}
export function validateDateTimeInput(
  value: string,
  timeZone = "UTC",
  required = false,
) {
  if (!value) return required ? null : "";
  return dateTimeInputToRFC3339(value, timeZone);
}

export function normalizeDateTimeInputValue(
  value?: string | null,
  timeZone = "UTC",
) {
  if (!value) return { canonical: "", display: "", invalid: false };
  const display = toDateTimeInputValue(value, timeZone);
  const canonical = display
    ? validateDateTimeInput(display, timeZone, false)
    : null;
  return canonical
    ? { canonical, display, invalid: false }
    : { canonical: "", display: "", invalid: true };
}

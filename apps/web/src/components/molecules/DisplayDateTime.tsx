"use client";
import { useDisplayConfig } from "@/components/providers/DisplayConfigProvider";
import { formatDateOnly, formatTimestamp } from "@/lib/date-time";
export function DisplayDateTime({
  value,
  dateOnly = false,
  seconds = false,
}: {
  value?: string | Date | null;
  dateOnly?: boolean;
  seconds?: boolean;
}) {
  const { locale, timeZone } = useDisplayConfig();
  return (
    <>
      {dateOnly
        ? formatDateOnly(
            typeof value === "string" ? value : value?.toISOString(),
            locale,
          )
        : formatTimestamp(value, { locale, timeZone, seconds })}
    </>
  );
}

export function formatNumber(
  value: number | string,
  maximumFractionDigits = 0,
) {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(
    numeric,
  );
}

export function formatCurrencyCompact(
  value: number | string,
  currency = "IDR",
) {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(numeric);
}

export function formatPercent(value: number | string) {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return `${formatNumber(numeric, 1)}%`;
}

export type DecimalValue = string | number | null | undefined;
type ExactDecimal = { coefficient: bigint; scale: number };

function parse(value: DecimalValue): ExactDecimal | null {
  if (value == null) return null;
  const match = String(value)
    .trim()
    .match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
  if (!match) return null;
  const [, sign, integer, fraction = ""] = match;
  return {
    coefficient: BigInt(`${sign === "-" ? "-" : ""}${integer}${fraction}`),
    scale: fraction.length,
  };
}

function rescale(value: ExactDecimal, scale: number) {
  if (value.scale <= scale)
    return {
      coefficient:
        value.coefficient * BigInt(10) ** BigInt(scale - value.scale),
      scale,
    };
  const divisor = BigInt(10) ** BigInt(value.scale - scale);
  const negative = value.coefficient < BigInt(0);
  const absolute = negative ? -value.coefficient : value.coefficient;
  let coefficient = absolute / divisor;
  if ((absolute % divisor) * BigInt(2) >= divisor) coefficient += BigInt(1);
  return { coefficient: negative ? -coefficient : coefficient, scale };
}

function stringify(value: ExactDecimal, trim = true) {
  const negative = value.coefficient < BigInt(0);
  const digits = (negative ? -value.coefficient : value.coefficient)
    .toString()
    .padStart(value.scale + 1, "0");
  const integer = value.scale ? digits.slice(0, -value.scale) : digits;
  let fraction = value.scale ? digits.slice(-value.scale) : "";
  if (trim) fraction = fraction.replace(/0+$/, "");
  return `${negative && value.coefficient !== BigInt(0) ? "-" : ""}${integer}${fraction ? `.${fraction}` : ""}`;
}

export function normalizeUserDecimal(value: string) {
  const input = value.trim();
  if (!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(input)) return null;
  const parsed = parse(input.replaceAll(",", ""));
  return parsed ? stringify(parsed) : null;
}

export function formatExactDecimal(
  value: DecimalValue,
  options: {
    fallback?: string;
    useGrouping?: boolean;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
  } = {},
) {
  const parsed = parse(value);
  if (!parsed) return options.fallback ?? "—";
  const min = Math.max(0, options.minimumFractionDigits ?? 0);
  const max = Math.max(min, options.maximumFractionDigits ?? parsed.scale);
  const result = stringify(rescale(parsed, max), max !== min);
  const [signedInteger, initialFraction = ""] = result.split(".");
  const fraction = initialFraction.padEnd(min, "0");
  const sign = signedInteger.startsWith("-") ? "-" : "";
  const integer = sign ? signedInteger.slice(1) : signedInteger;
  const grouped =
    options.useGrouping === false
      ? integer
      : integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}${grouped}${fraction ? `.${fraction}` : ""}`;
}

export function formatCanonicalDecimal(value: DecimalValue, fallback = "") {
  return formatExactDecimal(value, { fallback, useGrouping: false });
}

export function normalizeExactDecimalInputValue(
  value: DecimalValue,
  maximumFractionDigits?: number,
) {
  if (value == null || String(value).trim() === "") {
    return { canonical: "", display: "", invalid: false };
  }
  const canonical = normalizeUserDecimal(String(value));
  if (
    !canonical ||
    (maximumFractionDigits !== undefined &&
      (canonical.split(".")[1]?.length ?? 0) > maximumFractionDigits)
  ) {
    return { canonical: "", display: String(value), invalid: true };
  }
  return {
    canonical,
    display: formatExactDecimal(canonical, { fallback: "" }),
    invalid: false,
  };
}

export function sumExactDecimals(values: DecimalValue[]) {
  const parsed = values.map(parse);
  if (parsed.some((value) => value == null)) return null;
  const decimals = parsed as ExactDecimal[];
  const scale = decimals.reduce((max, value) => Math.max(max, value.scale), 0);
  return stringify({
    scale,
    coefficient: decimals.reduce(
      (sum, value) =>
        sum + value.coefficient * BigInt(10) ** BigInt(scale - value.scale),
      BigInt(0),
    ),
  });
}

export function multiplyExactDecimals(left: DecimalValue, right: DecimalValue) {
  const a = parse(left);
  const b = parse(right);
  return a && b
    ? stringify({
        coefficient: a.coefficient * b.coefficient,
        scale: a.scale + b.scale,
      })
    : null;
}

export function compareExactDecimals(left: DecimalValue, right: DecimalValue) {
  const a = parse(left);
  const b = parse(right);
  if (!a || !b) return null;
  const scale = Math.max(a.scale, b.scale);
  const ac = a.coefficient * BigInt(10) ** BigInt(scale - a.scale);
  const bc = b.coefficient * BigInt(10) ** BigInt(scale - b.scale);
  return ac === bc ? 0 : ac < bc ? -1 : 1;
}

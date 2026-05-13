export function formatNumber(n: number, opts: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat("en-US", opts).format(n);
}

export function formatUsd(n: number, compact = false) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(n);
}

export function formatPct(n: number, digits = 0) {
  return `${n.toFixed(digits)}%`;
}

export function formatRelative(iso: string, now = new Date("2026-05-12T12:00:00Z")) {
  const d = new Date(iso).getTime();
  const diffMs = d - now.getTime();
  const abs = Math.abs(diffMs);
  const minute = 60_000;
  const hour = minute * 60;
  const day = hour * 24;
  const week = day * 7;
  const sign = diffMs > 0 ? "in " : "";
  const suffix = diffMs > 0 ? "" : " ago";
  if (abs < hour) return `${sign}${Math.max(1, Math.round(abs / minute))}m${suffix}`;
  if (abs < day) return `${sign}${Math.round(abs / hour)}h${suffix}`;
  if (abs < week) return `${sign}${Math.round(abs / day)}d${suffix}`;
  return `${sign}${Math.round(abs / week)}w${suffix}`;
}

export function cropLabel(crop: string) {
  return crop.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function titleCase(s: string) {
  return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

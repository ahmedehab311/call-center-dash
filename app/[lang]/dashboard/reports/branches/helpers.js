// branch-report-helpers.js
export const BRANCH_ACCENT_COLORS = [
  "#7c3aed",
  "#06b6d4",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
];

export function getBranchDisplayName(branch) {
  return (
    branch?.branch_name_en ||
    branch?.branch_name_ar ||
    `Branch #${branch?.branch_id ?? "-"}`
  );
}

export function formatMoney(value, currency = "EGP") {
  const x = Number(value ?? 0);
  return `${x.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export function formatNumber(value) {
  return Number(value ?? 0).toLocaleString("en-US");
}

export function formatPct(value) {
  return `${Number(value ?? 0).toFixed(2)}%`;
}

export function getTrendMeta(trend, numericValue = 0) {
  const normalized = String(trend ?? "").toLowerCase();

  if (normalized === "up" || Number(numericValue) > 0) {
    return {
      label: "Up",
      color: "#22c55e",
      bg: "#22c55e22",
      border: "#22c55e55",
    };
  }

  if (normalized === "down" || Number(numericValue) < 0) {
    return {
      label: "Down",
      color: "#ef4444",
      bg: "#ef444422",
      border: "#ef444455",
    };
  }

  return {
    label: "Flat",
    color: "#f59e0b",
    bg: "#f59e0b22",
    border: "#f59e0b55",
  };
}
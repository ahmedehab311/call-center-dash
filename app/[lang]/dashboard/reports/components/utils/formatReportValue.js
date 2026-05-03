export function formatReportValue(value, type, formatters) {
  const { formatNumber, formatMoney, formatPercent } = formatters;

  if (type === "money") return formatMoney(value);

  if (type === "percent") return formatPercent(value);

  if (type === "count") {
    return formatNumber(value, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }

  return formatNumber(value);
}
const dollarFormatter = new Intl.NumberFormat('en-US')

// 38 -> "$38" (no decimals, consistent across all browsers).
export function formatDollar(value) {
  return `$${dollarFormatter.format(Number(value) || 0)}`
}

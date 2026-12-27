export function apiMessage(error, fallback = "Request failed") {
  const message = error?.response?.data?.message;
  if (Array.isArray(message)) return message.join(", ");
  return message || error?.message || fallback;
}

export const CURRENCY_STORAGE_KEY = "preferredCurrency";

export const CURRENCIES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "PKR", name: "Pakistani Rupee" },
  { code: "GBP", name: "British Pound" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
];

const CURRENCY_RATES_PER_USD = {
  USD: 1,
  EUR: 0.92,
  PKR: 280,
  GBP: 0.79,
  CAD: 1.36,
  AUD: 1.53,
};

let preferredCurrency = "USD";
if (typeof window !== "undefined") {
  const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
  if (CURRENCIES.some((currency) => currency.code === saved)) {
    preferredCurrency = saved;
  }
}

export function getPreferredCurrency() {
  return preferredCurrency;
}

export function refreshPreferredCurrency() {
  if (typeof window === "undefined") return;
  const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
  preferredCurrency = CURRENCIES.some((currency) => currency.code === saved)
    ? saved
    : "USD";
}

export function setPreferredCurrency(currency) {
  if (!CURRENCIES.some((item) => item.code === currency)) {
    throw new Error(`Unsupported currency: ${currency}`);
  }
  preferredCurrency = currency;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    window.dispatchEvent(new Event("preferredcurrencychange"));
  }
}

export function formatCurrency(
  value,
  sourceCurrency = "USD",
  targetCurrency = getPreferredCurrency(),
) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  if (!CURRENCY_RATES_PER_USD[sourceCurrency]) {
    throw new Error(`Unsupported source currency: ${sourceCurrency}`);
  }
  if (!CURRENCY_RATES_PER_USD[targetCurrency]) {
    throw new Error(`Unsupported target currency: ${targetCurrency}`);
  }
  const converted =
    (amount / CURRENCY_RATES_PER_USD[sourceCurrency]) *
    CURRENCY_RATES_PER_USD[targetCurrency];
  // Whole amounts and anything >= 1,000 read better without cents.
  const maxDigits = targetCurrency === "PKR" || Math.abs(converted) >= 1000 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: targetCurrency,
    minimumFractionDigits: Number.isInteger(converted) ? 0 : maxDigits,
    maximumFractionDigits: maxDigits,
  }).format(converted);
}

/** Short form for chart axes and tight spaces, e.g. $1.2K or $3.4M. */
export function compactCurrency(
  value,
  sourceCurrency = "USD",
  targetCurrency = getPreferredCurrency(),
) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  const converted =
    (amount / CURRENCY_RATES_PER_USD[sourceCurrency]) *
    CURRENCY_RATES_PER_USD[targetCurrency];
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: targetCurrency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(converted);
}
export function money(value, targetCurrency = getPreferredCurrency()) {
  return formatCurrency(value, "USD", targetCurrency);
}

export function formatFinancialValue(value, targetCurrency = getPreferredCurrency()) {
  if (typeof value === "number") return money(value, targetCurrency);
  if (typeof value !== "string" || value.trim() === "") return value ?? "—";
  if (value.includes("%")) return value;

  const match = value.match(
    /^\s*(?:(?:PKR|Rs\.?|USD|EUR|GBP|CAD|AUD)\s*|[$€£]\s*)?(-?\d[\d,]*(?:\.\d+)?)\s*(.*)$/i,
  );
  if (!match) return value;

  const [, amount, suffix] = match;
  const hasCurrencyPrefix = /^(?:\s*)(?:PKR|Rs\.?|USD|EUR|GBP|CAD|AUD|[$€£])/i.test(
    value,
  );
  const suffixCurrency = suffix.match(/^\s*(PKR|Rs\.?|USD|EUR|GBP|CAD|AUD)\b/i);
  const displaySuffix = suffixCurrency
    ? suffix.replace(/^\s*(?:PKR|Rs\.?|USD|EUR|GBP|CAD|AUD)\b/i, "")
    : suffix;
  const hasMonetarySuffix =
    /(?:\/\s*(?:month|year|order)|per\s+(?:month|year|order)|monthly|annually)/i.test(
      displaySuffix,
    );
  if (suffix && !hasCurrencyPrefix && !suffixCurrency && !hasMonetarySuffix) {
    return value;
  }

  const formattedAmount = money(Number(amount.replace(/,/g, "")), targetCurrency);
  return displaySuffix
    ? `${formattedAmount}${displaySuffix.startsWith("/") ? "" : " "}${displaySuffix}`
    : formattedAmount;
}

export function barWidth(amount, max) {
  const value = Number(amount);
  const top = Number(max);
  if (!Number.isFinite(value) || !Number.isFinite(top) || top <= 0) return "0%";
  return `${Math.min(100, Math.round((value / top) * 100))}%`;
}

export const ACTIVE_STARTUP_KEY = "activeStartupId";

const INDUSTRY_LABELS = {
  technology: "Technology",
  healthcare: "Healthcare",
  finance: "Finance",
  "e-commerce": "E-Commerce",
  education: "Education",
  "food-and-beverage": "Food & Beverage",
  logistics: "Logistics",
  "real-estate": "Real Estate",
  other: "Other",
};

export function industryLabel(value) {
  if (!value) return "—";
  return INDUSTRY_LABELS[value] || value;
}

export function industryValue(labelOrValue) {
  if (!labelOrValue) return "";
  if (INDUSTRY_LABELS[labelOrValue]) return labelOrValue;
  const match = Object.entries(INDUSTRY_LABELS).find(
    ([, label]) =>
      label.toLowerCase() === String(labelOrValue).trim().toLowerCase(),
  );
  return match ? match[0] : String(labelOrValue).trim();
}

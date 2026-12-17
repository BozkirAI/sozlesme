import type { AppLocale, CurrencyCode } from "../types/contract";

const ONES_TR = [
  "",
  "Bir",
  "İki",
  "Üç",
  "Dört",
  "Beş",
  "Altı",
  "Yedi",
  "Sekiz",
  "Dokuz",
];

const TENS_TR = [
  "",
  "On",
  "Yirmi",
  "Otuz",
  "Kırk",
  "Elli",
  "Altmış",
  "Yetmiş",
  "Seksen",
  "Doksan",
];

const SCALES_TR = ["", "Bin", "Milyon", "Milyar", "Trilyon"];

const ONES_EN = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS_EN = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

const SCALES_EN = ["", "Thousand", "Million", "Billion", "Trillion"];

const CURRENCY_UNITS_TR: Record<
  CurrencyCode,
  { major: string; minor: string; symbol: string }
> = {
  TRY: { major: "Türk Lirası", minor: "Kuruş", symbol: "TL" },
  USD: { major: "Amerikan Doları", minor: "Sent", symbol: "USD" },
  EUR: { major: "Avro", minor: "Sent", symbol: "EUR" },
};

const CURRENCY_UNITS_EN: Record<
  CurrencyCode,
  {
    majorSingular: string;
    majorPlural: string;
    minorSingular: string;
    minorPlural: string;
    symbol: string;
  }
> = {
  TRY: {
    majorSingular: "Turkish Lira",
    majorPlural: "Turkish Liras",
    minorSingular: "Kurus",
    minorPlural: "Kurus",
    symbol: "TRY",
  },
  USD: {
    majorSingular: "US Dollar",
    majorPlural: "US Dollars",
    minorSingular: "Cent",
    minorPlural: "Cents",
    symbol: "USD",
  },
  EUR: {
    majorSingular: "Euro",
    majorPlural: "Euros",
    minorSingular: "Cent",
    minorPlural: "Cents",
    symbol: "EUR",
  },
};

function convertHundredsTR(n: number): string {
  if (n === 0) return "";
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;

  if (h === 1) {
    parts.push("Yüz");
  } else if (h > 1) {
    parts.push(`${ONES_TR[h]} Yüz`);
  }

  if (t > 0 && TENS_TR[t]) {
    parts.push(TENS_TR[t]);
  }

  if (o > 0 && ONES_TR[o]) {
    parts.push(ONES_TR[o]);
  }

  return parts.join(" ");
}

function convertHundredsEN(n: number): string {
  if (n === 0) return "";
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;

  if (h > 0 && ONES_EN[h]) {
    parts.push(`${ONES_EN[h]} Hundred`);
  }

  if (rem > 0) {
    if (rem < 20 && ONES_EN[rem]) {
      parts.push(ONES_EN[rem]);
    } else {
      const t = Math.floor(rem / 10);
      const o = rem % 10;
      const tenWord = TENS_EN[t] ?? "";
      const oneWord = ONES_EN[o] ?? "";
      parts.push(oneWord ? `${tenWord}-${oneWord}` : tenWord);
    }
  }

  return parts.join(" ");
}

export function integerToTurkishWords(value: number): string {
  const safe = Math.floor(Math.abs(Number.isFinite(value) ? value : 0));
  if (safe === 0) return "Sıfır";

  const groups: number[] = [];
  let remaining = safe;
  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const group = groups[i] ?? 0;
    if (group === 0) continue;
    const scale = SCALES_TR[i] ?? "";

    // In Turkish, 1,000 is "Bin", never "Bir Bin"
    if (i === 1 && group === 1) {
      parts.push("Bin");
    } else {
      const text = convertHundredsTR(group);
      parts.push(scale ? `${text} ${scale}` : text);
    }
  }

  return parts.join(" ");
}

export function integerToEnglishWords(value: number): string {
  const safe = Math.floor(Math.abs(Number.isFinite(value) ? value : 0));
  if (safe === 0) return "Zero";

  const groups: number[] = [];
  let remaining = safe;
  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const group = groups[i] ?? 0;
    if (group === 0) continue;
    const scale = SCALES_EN[i] ?? "";
    const text = convertHundredsEN(group);
    parts.push(scale ? `${text} ${scale}` : text);
  }

  return parts.join(" ");
}

export function numberToTurkishCurrencyWords(
  amount: number,
  currency: CurrencyCode = "TRY"
): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const roundedCents = Math.round(safe * 100);
  const major = Math.floor(roundedCents / 100);
  const minor = roundedCents % 100;
  const unit = CURRENCY_UNITS_TR[currency];

  const majorWords = `${integerToTurkishWords(major)} ${unit.major}`;
  if (minor === 0) {
    return majorWords;
  }
  const minorWords = `${integerToTurkishWords(minor)} ${unit.minor}`;
  return `${majorWords} ${minorWords}`;
}

export function numberToEnglishCurrencyWords(
  amount: number,
  currency: CurrencyCode = "USD"
): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const roundedCents = Math.round(safe * 100);
  const major = Math.floor(roundedCents / 100);
  const minor = roundedCents % 100;
  const unit = CURRENCY_UNITS_EN[currency];

  const majorUnit = major === 1 ? unit.majorSingular : unit.majorPlural;
  const majorWords = `${integerToEnglishWords(major)} ${majorUnit}`;
  if (minor === 0) {
    return majorWords;
  }
  const minorUnit = minor === 1 ? unit.minorSingular : unit.minorPlural;
  const minorWords = `${integerToEnglishWords(minor)} ${minorUnit}`;
  return `${majorWords} and ${minorWords}`;
}

export function numberToCurrencyWords(
  amount: number,
  currency: CurrencyCode = "TRY",
  locale: AppLocale = "tr"
): string {
  return locale === "en"
    ? numberToEnglishCurrencyWords(amount, currency)
    : numberToTurkishCurrencyWords(amount, currency);
}

export function formatCurrencyTR(
  amount: number,
  currency: CurrencyCode = "TRY"
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
  const unit = CURRENCY_UNITS_TR[currency];
  return `${formatted} ${unit.symbol}`;
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = "TRY",
  locale: AppLocale = "tr"
): string {
  if (locale !== "en") return formatCurrencyTR(amount, currency);
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
  const unit = CURRENCY_UNITS_EN[currency];
  return `${formatted} ${unit.symbol}`;
}

export function formatDateTR(isoDate: string): string {
  if (!isoDate) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${day}.${month}.${year}`;
}

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDate(isoDate: string, locale: AppLocale = "tr"): string {
  if (locale !== "en") return formatDateTR(isoDate);
  if (!isoDate) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, monthStr, day] = match;
  const monthIdx = Number(monthStr) - 1;
  const monthName = EN_MONTHS[monthIdx];
  if (!monthName) return isoDate;
  return `${monthName} ${Number(day)}, ${year}`;
}

export function formatVatModeTR(mode: "haric" | "dahil" | "muaf"): string {
  switch (mode) {
    case "haric":
      return "KDV Hariç";
    case "dahil":
      return "KDV Dahil";
    case "muaf":
      return "KDV'den Muaf / İstisna";
  }
}

export function formatVatMode(
  mode: "haric" | "dahil" | "muaf",
  locale: AppLocale = "tr"
): string {
  if (locale !== "en") return formatVatModeTR(mode);
  switch (mode) {
    case "haric":
      return "Excluding VAT";
    case "dahil":
      return "Including VAT";
    case "muaf":
      return "VAT Exempt";
  }
}

import type { CurrencyCode } from "../types/contract";

const ONES = [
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

const TENS = [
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

const SCALES = ["", "Bin", "Milyon", "Milyar", "Trilyon"];

const CURRENCY_UNITS: Record<
  CurrencyCode,
  { major: string; minor: string; symbol: string }
> = {
  TRY: { major: "Türk Lirası", minor: "Kuruş", symbol: "TL" },
  USD: { major: "Amerikan Doları", minor: "Sent", symbol: "USD" },
  EUR: { major: "Avro", minor: "Sent", symbol: "EUR" },
};

function convertHundreds(n: number): string {
  if (n === 0) return "";
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;

  if (h === 1) {
    parts.push("Yüz");
  } else if (h > 1) {
    parts.push(`${ONES[h]} Yüz`);
  }

  if (t > 0 && TENS[t]) {
    parts.push(TENS[t]);
  }

  if (o > 0 && ONES[o]) {
    parts.push(ONES[o]);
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
    const scale = SCALES[i] ?? "";

    // In Turkish, 1,000 is "Bin", never "Bir Bin"
    if (i === 1 && group === 1) {
      parts.push("Bin");
    } else {
      const text = convertHundreds(group);
      parts.push(scale ? `${text} ${scale}` : text);
    }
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
  const unit = CURRENCY_UNITS[currency];

  const majorWords = `${integerToTurkishWords(major)} ${unit.major}`;
  if (minor === 0) {
    return majorWords;
  }
  const minorWords = `${integerToTurkishWords(minor)} ${unit.minor}`;
  return `${majorWords} ${minorWords}`;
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
  const unit = CURRENCY_UNITS[currency];
  return `${formatted} ${unit.symbol}`;
}

export function formatDateTR(isoDate: string): string {
  if (!isoDate) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${day}.${month}.${year}`;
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

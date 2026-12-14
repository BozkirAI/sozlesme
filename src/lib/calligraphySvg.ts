/**
 * Generates crisp vector SVG data URLs for calligraphic typed signatures
 * so keyboard-created signatures print with razor-sharp vector clarity on A4.
 */

export const CALLIGRAPHY_STYLES: readonly {
  id: 0 | 1 | 2 | 3;
  name: string;
  fontFamily: string;
  fontStyle: string;
  fontWeight: number;
  letterSpacing: string;
  slantDeg: number;
  flourish: "underline" | "wave" | "loop" | "minimal";
}[] = [
  {
    id: 0,
    name: "Klasik Mürekkep",
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif",
    fontStyle: "italic",
    fontWeight: 600,
    letterSpacing: "0.02em",
    slantDeg: -7,
    flourish: "wave",
  },
  {
    id: 1,
    name: "Diplomatik Kaligrafi",
    fontFamily: "'Segoe Script', 'Brush Script MT', 'Apple Chancery', cursive",
    fontStyle: "italic",
    fontWeight: 500,
    letterSpacing: "0.01em",
    slantDeg: -4,
    flourish: "loop",
  },
  {
    id: 2,
    name: "Modern Paraf",
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    fontStyle: "italic",
    fontWeight: 700,
    letterSpacing: "-0.03em",
    slantDeg: -10,
    flourish: "underline",
  },
  {
    id: 3,
    name: "Resmi İnce Serif",
    fontFamily: "Georgia, 'Palatino Linotype', serif",
    fontStyle: "italic",
    fontWeight: 400,
    letterSpacing: "0.05em",
    slantDeg: -5,
    flourish: "minimal",
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildCalligraphySvgDataUrl(
  name: string,
  styleIndex: 0 | 1 | 2 | 3 = 0
): string {
  const clean = name.trim();
  if (!clean) return "";
  const style = CALLIGRAPHY_STYLES[styleIndex] ?? CALLIGRAPHY_STYLES[0]!;
  const fontSize = clean.length > 26 ? 21 : clean.length > 20 ? 25 : clean.length > 14 ? 30 : 36;

  let flourishPath = "";
  if (style.flourish === "wave") {
    flourishPath =
      '<path d="M28 88 Q 125 74, 220 86 T 372 78" fill="none" stroke="#111827" stroke-width="1.9" stroke-linecap="round" opacity="0.82"/>';
  } else if (style.flourish === "loop") {
    flourishPath =
      '<path d="M32 86 C 105 96, 265 72, 356 84 C 374 86, 370 96, 332 93" fill="none" stroke="#111827" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>';
  } else if (style.flourish === "underline") {
    flourishPath =
      '<path d="M36 86 L 364 80" fill="none" stroke="#111827" stroke-width="2.1" stroke-linecap="round" opacity="0.85"/>';
  } else {
    flourishPath =
      '<path d="M76 86 Q 200 82, 324 86" fill="none" stroke="#111827" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>';
  }

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 112" width="400" height="112">',
    `<g transform="translate(200, 0) skewX(${style.slantDeg})">`,
    `<text x="0" y="64" text-anchor="middle" fill="#0f172a" font-family="${escapeXml(style.fontFamily)}" font-style="${style.fontStyle}" font-weight="${style.fontWeight}" font-size="${fontSize}" letter-spacing="${style.letterSpacing}">${escapeXml(clean)}</text>`,
    "</g>",
    flourishPath,
    "</svg>",
  ].join("");

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Compact, zero-dependency, standards-compliant QR Code (ISO/IEC 18004)
 * generator supporting Byte mode (UTF-8) with Error Correction Level L,
 * Versions 1 to 10 (up to 271 bytes) — ideal for offline verification URLs
 * and SHA-256 integrity seals printed as crisp vector SVG.
 */

// Error Correction Level L parameters per version (1..10):
// [totalCodewords, ecCodewordsPerBlock, group1Blocks, group1DataCw, group2Blocks, group2DataCw]
const VERSION_L_TABLE: readonly [number, number, number, number, number, number][] = [
  [26, 7, 1, 19, 0, 0], // V1 (21x21)
  [44, 10, 1, 34, 0, 0], // V2 (25x25)
  [70, 15, 1, 55, 0, 0], // V3 (29x29)
  [100, 20, 1, 80, 0, 0], // V4 (33x33)
  [134, 26, 1, 108, 0, 0], // V5 (37x37)
  [172, 18, 2, 68, 0, 0], // V6 (41x41)
  [196, 20, 2, 78, 0, 0], // V7 (45x45)
  [242, 24, 2, 97, 0, 0], // V8 (49x49)
  [292, 30, 2, 116, 0, 0], // V9 (53x53)
  [346, 18, 2, 68, 2, 69], // V10 (57x57)
];

const ALIGNMENT_POSITIONS: readonly (readonly number[])[] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

// Format info strings for ECC Level L (01) and masks 0..7, pre-masked with 101010000010010
const FORMAT_INFO_L: readonly number[] = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
];

// Version info bits for versions 7..10 (18-bit BCH)
const VERSION_INFO: Record<number, number> = {
  7: 0x07c94,
  8: 0x085bc,
  9: 0x09a99,
  10: 0x0a4d3,
};

// GF(256) with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]!;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[(GF_LOG[a]! + GF_LOG[b]!) % 255]!;
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j++) {
      next[j] = (next[j]! ^ poly[j]!) & 0xff;
      next[j + 1] = (next[j + 1]! ^ gfMul(poly[j]!, factor)) & 0xff;
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i]! ^ rem[0]!;
    for (let j = 0; j < ecCount - 1; j++) {
      rem[j] = rem[j + 1]!;
    }
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] = rem[j]! ^ gfMul(gen[j + 1]!, factor);
      }
    }
  }
  return rem;
}

function chooseVersion(byteLen: number): number {
  for (let v = 1; v <= VERSION_L_TABLE.length; v++) {
    const [, , g1b, g1d, g2b, g2d] = VERSION_L_TABLE[v - 1]!;
    const totalData = g1b * g1d + g2b * g2d;
    const countBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + countBits + byteLen * 8;
    if (neededBits <= totalData * 8) {
      return v;
    }
  }
  throw new Error("QR kodu verisi desteklenen uzunluğu aşıyor.");
}

export interface QrMatrix {
  version: number;
  size: number;
  modules: boolean[][];
}

export function generateQrMatrix(text: string): QrMatrix {
  const payload = new TextEncoder().encode(text);
  const version = chooseVersion(payload.length);
  const [, ecPerBlock, g1b, g1d, g2b, g2d] = VERSION_L_TABLE[version - 1]!;
  const totalDataCw = g1b * g1d + g2b * g2d;

  // Build bit buffer: Mode (0100 = Byte) + Char Count + Data + Terminator + Pad
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  pushBits(0b0100, 4);
  pushBits(payload.length, version <= 9 ? 8 : 16);
  for (const b of payload) pushBits(b, 8);

  const capacityBits = totalDataCw * 8;
  const termLen = Math.min(4, capacityBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(totalDataCw);
  let byteIdx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j]!;
    dataBytes[byteIdx++] = val;
  }
  const padBytes = [0xec, 0x11];
  let padToggle = 0;
  while (byteIdx < totalDataCw) {
    dataBytes[byteIdx++] = padBytes[padToggle]! ;
    padToggle ^= 1;
  }

  // Split into blocks & compute Reed-Solomon ECC
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let b = 0; b < g1b; b++) {
    const slice = dataBytes.slice(offset, offset + g1d);
    offset += g1d;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEcc(slice, ecPerBlock));
  }
  for (let b = 0; b < g2b; b++) {
    const slice = dataBytes.slice(offset, offset + g2d);
    offset += g2d;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEcc(slice, ecPerBlock));
  }

  // Interleave codewords
  const interleaved: number[] = [];
  const maxDataLen = Math.max(g1d, g2d);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]!);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const ec of ecBlocks) {
      interleaved.push(ec[i]!);
    }
  }

  const size = version * 4 + 17;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const isFunc: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    grid[r]![c] = dark;
    isFunc[r]![c] = true;
  };

  // Finder patterns + separators
  const drawFinder = (tr: number, tc: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        const inSep = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        setFunc(r, c, !inSep && (inBorder || inCenter));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (!isFunc[6]![i]) setFunc(6, i, i % 2 === 0);
    if (!isFunc[i]![6]) setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const align = ALIGNMENT_POSITIONS[version - 1] ?? [];
  for (const ar of align) {
    for (const ac of align) {
      if (isFunc[ar]![ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(ar + dr, ac + dc, dist === 2 || dist === 0);
        }
      }
    }
  }

  // Reserve format info areas & dark module
  for (let i = 0; i <= 8; i++) {
    if (!isFunc[8]![i]) setFunc(8, i, false);
    if (!isFunc[i]![8]) setFunc(i, 8, false);
  }
  for (let i = size - 8; i < size; i++) {
    setFunc(8, i, false);
    setFunc(i, 8, false);
  }
  setFunc(size - 8, 8, true); // dark module

  // Version info for >= 7
  const vInfo = VERSION_INFO[version];
  if (vInfo !== undefined) {
    for (let i = 0; i < 18; i++) {
      const bit = ((vInfo >>> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setFunc(r, c, bit);
      setFunc(c, r, bit);
    }
  }

  // Place data bits in upward/downward 2-column zig-zag
  let bitStreamIdx = 0;
  const totalBits = interleaved.length * 8;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--; // skip vertical timing column
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (isFunc[r]![c]) continue;
        let dark = false;
        if (bitStreamIdx < totalBits) {
          const cw = interleaved[bitStreamIdx >> 3]!;
          dark = ((cw >>> (7 - (bitStreamIdx & 7))) & 1) === 1;
          bitStreamIdx++;
        }
        grid[r]![c] = dark;
      }
    }
    upward = !upward;
  }

  // Apply mask 0 ((r + c) % 2 === 0) vs mask 2 (c % 3 === 0) and pick lower penalty
  const maskFns: ((r: number, c: number) => boolean)[] = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
  ];

  let bestMask = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  let bestGrid = grid;

  for (let m = 0; m < maskFns.length; m++) {
    const fn = maskFns[m]!;
    const candidate = grid.map((row, r) =>
      row.map((cell, c) => (isFunc[r]![c] ? cell : fn(r, c) ? !cell : cell))
    );
    applyFormatBits(candidate, size, FORMAT_INFO_L[m]!);
    const score = penaltyScore(candidate, size);
    if (score < bestScore) {
      bestScore = score;
      bestMask = m;
      bestGrid = candidate;
    }
  }

  // Ensure format bits match bestMask
  applyFormatBits(bestGrid, size, FORMAT_INFO_L[bestMask]!);

  return { version, size, modules: bestGrid };
}

function applyFormatBits(mat: boolean[][], size: number, fmt: number): void {
  const bit = (i: number) => ((fmt >>> i) & 1) === 1;
  // Top-left around finder
  for (let i = 0; i <= 5; i++) mat[8]![i] = bit(14 - i);
  mat[8]![7] = bit(8);
  mat[8]![8] = bit(7);
  mat[7]![8] = bit(6);
  for (let i = 9; i <= 14; i++) mat[14 - i]![8] = bit(14 - i);
  // Bottom-left and top-right
  for (let i = 0; i <= 6; i++) mat[size - 1 - i]![8] = bit(14 - i);
  for (let i = 0; i <= 7; i++) mat[8]![size - 8 + i] = bit(7 - i);
}

function penaltyScore(mat: boolean[][], size: number): number {
  let score = 0;
  // Run-length horizontal & vertical
  for (let r = 0; r < size; r++) {
    let runH = 1;
    let runV = 1;
    for (let c = 1; c < size; c++) {
      if (mat[r]![c] === mat[r]![c - 1]) {
        runH++;
      } else {
        if (runH >= 5) score += runH - 2;
        runH = 1;
      }
      if (mat[c]![r] === mat[c - 1]![r]) {
        runV++;
      } else {
        if (runV >= 5) score += runV - 2;
        runV = 1;
      }
    }
    if (runH >= 5) score += runH - 2;
    if (runV >= 5) score += runV - 2;
  }
  // 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mat[r]![c];
      if (v === mat[r]![c + 1] && v === mat[r + 1]![c] && v === mat[r + 1]![c + 1]) {
        score += 3;
      }
    }
  }
  return score;
}

export function qrMatrixToSvgPath(matrix: QrMatrix, quietZone = 2): {
  viewBox: string;
  pathD: string;
} {
  const dim = matrix.size + quietZone * 2;
  const parts: string[] = [];
  for (let r = 0; r < matrix.size; r++) {
    const row = matrix.modules[r]!;
    for (let c = 0; c < matrix.size; c++) {
      if (row[c]) {
        parts.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`);
      }
    }
  }
  return {
    viewBox: `0 0 ${dim} ${dim}`,
    pathD: parts.join(""),
  };
}

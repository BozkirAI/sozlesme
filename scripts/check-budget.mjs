import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { gzipSync } from "node:zlib";

const DIST_DIR = join(process.cwd(), "dist");
const ASSETS_DIR = join(DIST_DIR, "assets");

const BUDGETS_GZIP_KB = {
  totalJs: 200,
  totalCss: 50,
  singleJs: 140,
};

function walk(dir) {
  const entries = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      entries.push(...walk(full));
    } else {
      entries.push(full);
    }
  }
  return entries;
}

const files = walk(ASSETS_DIR);
let totalJsGzip = 0;
let totalCssGzip = 0;
let maxJsGzip = 0;
let maxJsName = "";
const rows = [];

for (const file of files) {
  const ext = extname(file).toLowerCase();
  if (ext !== ".js" && ext !== ".css") continue;
  const raw = readFileSync(file);
  const gz = gzipSync(raw, { level: 9 }).length;
  const name = file.slice(DIST_DIR.length + 1).replace(/\\/g, "/");
  rows.push({ name, ext, rawKb: raw.length / 1024, gzKb: gz / 1024 });

  if (ext === ".js") {
    totalJsGzip += gz;
    if (gz > maxJsGzip) {
      maxJsGzip = gz;
      maxJsName = name;
    }
  } else if (ext === ".css") {
    totalCssGzip += gz;
  }
}

const totalJsKb = totalJsGzip / 1024;
const totalCssKb = totalCssGzip / 1024;
const maxJsKb = maxJsGzip / 1024;

console.log("BozkırEdu Sözleşme — Performans Bütçesi Raporu");
console.log("----------------------------------------------");
for (const r of rows.sort((a, b) => b.gzKb - a.gzKb)) {
  console.log(
    `${r.name.padEnd(44)} raw: ${r.rawKb.toFixed(1).padStart(6)} KB | gzip: ${r.gzKb.toFixed(1).padStart(6)} KB`
  );
}
console.log("----------------------------------------------");
console.log(
  `Toplam JS  (gzip): ${totalJsKb.toFixed(1)} KB / ${BUDGETS_GZIP_KB.totalJs} KB`
);
console.log(
  `En Büyük JS(gzip): ${maxJsKb.toFixed(1)} KB / ${BUDGETS_GZIP_KB.singleJs} KB (${maxJsName})`
);
console.log(
  `Toplam CSS (gzip): ${totalCssKb.toFixed(1)} KB / ${BUDGETS_GZIP_KB.totalCss} KB`
);

const failures = [];
if (totalJsKb > BUDGETS_GZIP_KB.totalJs) {
  failures.push(`Toplam JS gzip (${totalJsKb.toFixed(1)} KB) > ${BUDGETS_GZIP_KB.totalJs} KB`);
}
if (maxJsKb > BUDGETS_GZIP_KB.singleJs) {
  failures.push(`En büyük JS chunk (${maxJsKb.toFixed(1)} KB) > ${BUDGETS_GZIP_KB.singleJs} KB`);
}
if (totalCssKb > BUDGETS_GZIP_KB.totalCss) {
  failures.push(`Toplam CSS gzip (${totalCssKb.toFixed(1)} KB) > ${BUDGETS_GZIP_KB.totalCss} KB`);
}

if (failures.length > 0) {
  console.error("\nBÜTÇE AŞIMI:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}

console.log("\nOK: Tüm bundle boyutları bütçe sınırları içinde.");

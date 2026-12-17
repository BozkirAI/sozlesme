import { describe, expect, it } from "vitest";
import {
  buildRenderedClauses,
  createDocumentFromTemplate,
  getTemplateCatalog,
  recalcMilestonesTotal,
  syncMilestoneAmountsFromTotal,
  TEMPLATE_CATALOG,
} from "./templates";
import {
  formatCurrencyTR,
  integerToEnglishWords,
  integerToTurkishWords,
  numberToEnglishCurrencyWords,
  numberToTurkishCurrencyWords,
} from "./turkishNumber";
import {
  parseSignedPackageJson,
  sealContractPackage,
  serializeSignedPackage,
  verifySignedPackage,
} from "./cryptoSeal";
import { diffClauses, diffWords } from "./diffEngine";
import { generateQrMatrix, qrMatrixToSvgPath } from "./qrSvg";
import { buildCalligraphySvgDataUrl } from "./calligraphySvg";

describe("6 Çevrimdışı Şablon ve Dinamik Madde Motoru", () => {
  it("tüm 6 şablonu eksiksiz oluşturur ve kesintisiz numaralandırır", () => {
    expect(TEMPLATE_CATALOG).toHaveLength(6);
    for (const meta of TEMPLATE_CATALOG) {
      const doc = createDocumentFromTemplate(meta.id);
      const clauses = buildRenderedClauses(doc);
      expect(clauses.length).toBeGreaterThanOrEqual(4);
      clauses.forEach((c, idx) => {
        expect(c.number).toBe(idx + 1);
        expect(c.title.length).toBeGreaterThan(2);
        expect(c.paragraphs.length).toBeGreaterThan(0);
      });
    }
  });

  it("opsiyonel koruma maddeleri açılıp kapatıldığında madde numaralarını anında yeniden sayar", () => {
    const doc = createDocumentFromTemplate("freelance-yazilim");
    const baseClauses = buildRenderedClauses(doc);
    const baseCount = baseClauses.length;

    // Rekabet Yasağı ve Gecikme Cezası kapalı başlar, ikisini açalım
    const expanded = {
      ...doc,
      protections: {
        ...doc.protections,
        nonCompete: { enabled: true, months: 18 },
        latePenalty: { enabled: true, dailyPermille: 3 },
      },
      customClauses: [
        {
          id: "cust-1",
          title: "Portföyde Yayınlama İzni",
          paragraphs: ["Yüklenici tamamlanan projeyi portföyünde gösterebilir."],
        },
      ],
    };

    const expandedClauses = buildRenderedClauses(expanded);
    expect(expandedClauses.length).toBe(baseCount + 3);
    expect(expandedClauses.map((c) => c.number)).toEqual(
      Array.from({ length: expandedClauses.length }, (_, i) => i + 1)
    );
    expect(expandedClauses.some((c) => c.key === "prot-noncompete")).toBe(true);
    expect(expandedClauses.some((c) => c.key === "prot-late-penalty")).toBe(true);
    expect(expandedClauses.some((c) => c.key === "custom-cust-1")).toBe(true);

    // Son maddedeki toplam madde sayısı metni güncel olmalı
    const lastClause = expandedClauses[expandedClauses.length - 1]!;
    expect(lastClause.paragraphs.join(" ")).toContain(
      `toplam ${expandedClauses.length}`
    );

    // Şimdi Fikri Mülkiyet ve Mücbir Sebep kapatıldığında sayılar yine 1..N olmalı
    const trimmed = {
      ...expanded,
      protections: {
        ...expanded.protections,
        ipTransfer: { ...expanded.protections.ipTransfer, enabled: false },
        forceMajeure: { enabled: false },
      },
    };
    const trimmedClauses = buildRenderedClauses(trimmed);
    expect(trimmedClauses.length).toBe(expandedClauses.length - 2);
    expect(trimmedClauses.map((c) => c.number)).toEqual(
      Array.from({ length: trimmedClauses.length }, (_, i) => i + 1)
    );
  });
});

describe("Ödeme Takvimi Toplamı ve Türkçe Yazıyla Tutar Motoru", () => {
  it("Türkçe sayı okunuşu kurallarını doğru uygular (Bin, Yüz, Kuruş, Döviz)", () => {
    expect(integerToTurkishWords(0)).toBe("Sıfır");
    expect(integerToTurkishWords(100)).toBe("Yüz");
    expect(integerToTurkishWords(1000)).toBe("Bin");
    expect(integerToTurkishWords(1100)).toBe("Bin Yüz");
    expect(integerToTurkishWords(85000)).toBe("Seksen Beş Bin");
    expect(integerToTurkishWords(125430)).toBe(
      "Yüz Yirmi Beş Bin Dört Yüz Otuz"
    );

    expect(numberToTurkishCurrencyWords(120000, "TRY")).toBe(
      "Yüz Yirmi Bin Türk Lirası"
    );
    expect(numberToTurkishCurrencyWords(85450.75, "TRY")).toBe(
      "Seksen Beş Bin Dört Yüz Elli Türk Lirası Yetmiş Beş Kuruş"
    );
    expect(numberToTurkishCurrencyWords(2500.5, "USD")).toBe(
      "İki Bin Beş Yüz Amerikan Doları Elli Sent"
    );
    expect(numberToTurkishCurrencyWords(1000, "EUR")).toBe("Bin Avro");
  });

  it("ödeme takvimi tutarlarını toplam bedelle uyumlu hesaplar ve sözleşme maddesine yansıtır", () => {
    const doc = createDocumentFromTemplate("freelance-yazilim");
    const synced = syncMilestoneAmountsFromTotal(doc.milestones, 95000);
    const sum = recalcMilestonesTotal(synced);
    expect(sum).toBe(95000);

    const updatedDoc = { ...doc, totalAmount: 95000, milestones: synced };
    const clauses = buildRenderedClauses(updatedDoc);
    const paymentClause = clauses.find((c) => c.key === "payment")!;
    expect(paymentClause).toBeDefined();
    const text = paymentClause.paragraphs.join(" ");
    expect(text).toContain(formatCurrencyTR(95000, "TRY"));
    expect(text).toContain("Doksan Beş Bin Türk Lirası");
  });
});

describe("Web Crypto SHA-256 Belge Bütünlük Mührü ve Sahtecilik Yakalama", () => {
  it("deterministik SHA-256 mühür üretir ve orijinal paketi doğrular", async () => {
    const doc = createDocumentFromTemplate("freelance-yazilim");
    const pkg1 = await sealContractPackage(doc, "2026-12-14T10:00:00.000Z");
    const pkg2 = await sealContractPackage(doc, "2026-12-14T10:00:00.000Z");

    expect(pkg1.seal.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(pkg1.seal.hash).toBe(pkg2.seal.hash);

    const verification = await verifySignedPackage(pkg1);
    expect(verification.valid).toBe(true);
    expect(verification.computedHash).toBe(pkg1.seal.hash);
  });

  it("metinde tek bir virgül, rakam veya karakter değiştirildiğinde sahteciliği yakalar", async () => {
    const doc = createDocumentFromTemplate("grafik-uiux");
    const pkg = await sealContractPackage(doc, "2026-12-14T12:00:00.000Z");

    // 1) Tutar alanında tek rakam değişikliği (75000 -> 75001)
    const tamperedAmount = structuredClone(pkg);
    tamperedAmount.document.totalAmount = 75001;
    const res1 = await verifySignedPackage(tamperedAmount);
    expect(res1.valid).toBe(false);
    expect(res1.computedHash).not.toBe(res1.expectedHash);

    // 2) Render edilmiş madde metninde tek bir virgül değişikliği
    const tamperedComma = structuredClone(pkg);
    tamperedComma.renderedClauses[0]!.paragraphs[0] =
      tamperedComma.renderedClauses[0]!.paragraphs[0]!.replace(",", ";");
    const res2 = await verifySignedPackage(tamperedComma);
    expect(res2.valid).toBe(false);

    // 3) Taraf adında tek harf değişikliği
    const tamperedParty = structuredClone(pkg);
    tamperedParty.document.client.fullName = `${tamperedParty.document.client.fullName}.`;
    const res3 = await verifySignedPackage(tamperedParty);
    expect(res3.valid).toBe(false);
  });

  it("JSON dışa aktarma ve içe aktarma round-trip sonrası bütünlüğü korur", async () => {
    const doc = createDocumentFromTemplate("bakim-destek");
    doc.providerSignature = {
      ...doc.providerSignature,
      mode: "type",
      typedName: "Deniz Çınar Güven",
      dataUrl: buildCalligraphySvgDataUrl("Deniz Çınar Güven", 0),
      confirmedAt: "2026-12-14T15:00:00.000Z",
    };

    const sealed = await sealContractPackage(doc, "2026-12-14T15:05:00.000Z");
    const serialized = serializeSignedPackage(sealed);
    const parsed = parseSignedPackageJson(serialized);
    const verified = await verifySignedPackage(parsed);

    expect(verified.valid).toBe(true);
    expect(parsed.document.providerSignature.typedName).toBe("Deniz Çınar Güven");
    expect(parsed.seal.hash).toBe(sealed.seal.hash);
  });
});

describe("Sürüm Karşılaştırma (Kelime ve Madde Diff Motoru)", () => {
  it("eklenen ve silinen kelimeleri doğru sınıflandırır", () => {
    const tokens = diffWords(
      "Teslim süresi 30 gün olup bedel 50.000 TL olarak kararlaştırılmıştır.",
      "Teslim süresi 45 iş günü olup bedel 65.000 TL olarak kararlaştırılmıştır."
    );
    const addedText = tokens
      .filter((t) => t.type === "added")
      .map((t) => t.text)
      .join(" ");
    const removedText = tokens
      .filter((t) => t.type === "removed")
      .map((t) => t.text)
      .join(" ");

    expect(addedText).toContain("45");
    expect(addedText).toContain("65.000");
    expect(removedText).toContain("30");
    expect(removedText).toContain("50.000");
  });

  it("ilk taslak ile güncel taslak arasındaki eklenen, silinen ve değişen maddeleri raporlar", () => {
    const baselineDoc = createDocumentFromTemplate("freelance-yazilim");
    const baselineClauses = buildRenderedClauses(baselineDoc);

    const revisedDoc = structuredClone(baselineDoc);
    revisedDoc.totalAmount = 145000;
    revisedDoc.protections.nonCompete = { enabled: true, months: 12 };
    revisedDoc.protections.forceMajeure = { enabled: false };
    const revisedClauses = buildRenderedClauses(revisedDoc);

    const report = diffClauses(baselineClauses, revisedClauses);
    expect(report.summary.addedClauses).toBe(1);
    expect(report.summary.removedClauses).toBe(1);
    expect(report.summary.modifiedClauses).toBeGreaterThanOrEqual(1);
    expect(
      report.items.find((i) => i.key === "prot-noncompete")?.status
    ).toBe("added");
    expect(
      report.items.find((i) => i.key === "prot-force-majeure")?.status
    ).toBe("removed");
    expect(report.items.find((i) => i.key === "payment")?.status).toBe(
      "modified"
    );
  });
});

describe("Çevrimdışı Vektörel QR Kod Üretici", () => {
  it("doğrulama bağlantısı için geçerli kare matris ve SVG path üretir", () => {
    const url =
      "https://sozlesme.bozkiredu.org/#dogrula?ref=BZK-2026-YZL-042&sha=8f4c12ab91e234cd";
    const matrix = generateQrMatrix(url);
    expect(matrix.size).toBe(matrix.version * 4 + 17);
    expect(matrix.modules.length).toBe(matrix.size);
    // Top-left finder pattern corner & center must be dark
    expect(matrix.modules[0]![0]).toBe(true);
    expect(matrix.modules[3]![3]).toBe(true);
    expect(matrix.modules[0]![6]).toBe(true);

    const svg = qrMatrixToSvgPath(matrix, 2);
    expect(svg.viewBox).toBe(`0 0 ${matrix.size + 4} ${matrix.size + 4}`);
    expect(svg.pathD.length).toBeGreaterThan(200);
  });
});

describe("İngilizce (EN) Çok Dilli Şablonlar, Yazıyla Tutar ve Çapraz Doğrulama", () => {
  it("tüm 6 İngilizce şablonu eksiksiz oluşturur ve kesintisiz numaralandırır", () => {
    const enCatalog = getTemplateCatalog("en");
    expect(enCatalog).toHaveLength(6);
    for (const meta of enCatalog) {
      const doc = createDocumentFromTemplate(meta.id, "en");
      expect(doc.locale).toBe("en");
      const clauses = buildRenderedClauses(doc);
      expect(clauses.length).toBeGreaterThanOrEqual(4);
      clauses.forEach((c, idx) => {
        expect(c.number).toBe(idx + 1);
        expect(c.title.length).toBeGreaterThan(2);
      });
    }
  });

  it("İngilizce sayı ve para birimi yazıyla çevirimini doğru üretir", () => {
    expect(integerToEnglishWords(0)).toBe("Zero");
    expect(integerToEnglishWords(1000)).toBe("One Thousand");
    expect(integerToEnglishWords(125430)).toBe(
      "One Hundred Twenty-Five Thousand Four Hundred Thirty"
    );
    expect(numberToEnglishCurrencyWords(4800, "USD")).toBe(
      "Four Thousand Eight Hundred US Dollars"
    );
    expect(numberToEnglishCurrencyWords(1000.5, "EUR")).toBe(
      "One Thousand Euros and Fifty Cents"
    );
    expect(numberToEnglishCurrencyWords(1, "TRY")).toBe("One Turkish Lira");
  });

  it("İngilizce mühürlenen sözleşmeyi hem TR hem EN arayüzde doğrular ve tek karakter sahteciliği yakalar", async () => {
    const enDoc = createDocumentFromTemplate("freelance-yazilim", "en");
    const pkg = await sealContractPackage(enDoc, "2026-12-17T19:00:00.000Z");

    const validInEn = await verifySignedPackage(pkg, "en");
    const validInTr = await verifySignedPackage(pkg, "tr");
    expect(validInEn.valid).toBe(true);
    expect(validInTr.valid).toBe(true);

    const tampered = structuredClone(pkg);
    tampered.document.totalAmount += 1;
    const failed = await verifySignedPackage(tampered, "en");
    expect(failed.valid).toBe(false);
    expect(failed.reason).toContain("Modification detected");
  });
});

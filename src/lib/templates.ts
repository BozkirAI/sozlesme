import type {
  AppLocale,
  ContractDocument,
  MilestoneItem,
  RenderedClause,
  TemplateId,
  TemplateMeta,
} from "../types/contract";
import {
  formatCurrencyTR,
  formatDateTR,
  formatVatModeTR,
  numberToTurkishCurrencyWords,
} from "./turkishNumber";
import {
  buildEnglishRenderedClauses,
  createEnglishDocumentFromTemplate,
  TEMPLATE_CATALOG_EN,
} from "./templatesEn";

export const TEMPLATE_CATALOG: readonly TemplateMeta[] = [
  {
    id: "freelance-yazilim",
    shortTitle: "Yazılım Geliştirme",
    fullTitle: "Freelance Yazılım, Web ve Mobil Uygulama Geliştirme Sözleşmesi",
    category: "Yazılım ve Mühendislik",
    summary:
      "Web, mobil veya API geliştirme projeleri için kaynak kod devri, kilometre taşı ödeme takvimi, revizyon sınırı ve teknik kabul hükümleri.",
    badge: "En Sık Kullanılan",
    clauseEstimate: "9–13 Madde",
    hasPaymentSchedule: true,
  },
  {
    id: "grafik-uiux",
    shortTitle: "Grafik ve UI/UX Tasarım",
    fullTitle: "Grafik, Marka ve UI/UX Tasarım Hizmet Sözleşmesi",
    category: "Tasarım ve Kreatif",
    summary:
      "Marka kimliği, tasarım sistemi, Figma ekranları ve baskı/dijital varlık üretimi için telif devri ve revizyon turu korumalı sözleşme.",
    badge: "Tasarımcılar",
    clauseEstimate: "9–13 Madde",
    hasPaymentSchedule: true,
  },
  {
    id: "gizlilik-nda",
    shortTitle: "Gizlilik Sözleşmesi (NDA)",
    fullTitle: "Karşılıklı Gizlilik ve Sır Saklama Sözleşmesi (NDA)",
    category: "Ticari Koruma",
    summary:
      "İş görüşmeleri, kaynak kod paylaşımı ve teknik ortaklıklar öncesi ticari sırların, belgelerin ve verilerin karşılıklı korunması.",
    badge: "Çift Yönlü",
    clauseEstimate: "7–10 Madde",
    hasPaymentSchedule: false,
  },
  {
    id: "teslim-tutanagi",
    shortTitle: "İş Teslim Tutanağı",
    fullTitle: "Proje / İş Teslim ve Kesin Kabul Tutanağı",
    category: "Resmi Tutanak",
    summary:
      "Tamamlanan yazılım, tasarım veya kurulum teslimatlarının eksiksiz devredildiğini ve kesin kabulün yapıldığını kayıt altına alan resmi tutanak.",
    badge: "Kabul Belgesi",
    clauseEstimate: "6–9 Madde",
    hasPaymentSchedule: true,
  },
  {
    id: "bakim-destek",
    shortTitle: "Bakım ve Teknik Destek",
    fullTitle: "Aylık Bakım, Sunucu ve Teknik Destek Sözleşmesi",
    category: "Sürekli Hizmet",
    summary:
      "Canlı sistemler için SLA müdahale süreleri, güvenlik güncellemeleri, yedekleme periyotları ve aylık düzenli faturalandırma çerçevesi.",
    badge: "SLA & Retainer",
    clauseEstimate: "8–12 Madde",
    hasPaymentSchedule: true,
  },
  {
    id: "kvkk-aydinlatma",
    shortTitle: "KVKK Aydınlatma ve Rıza",
    fullTitle: "KVKK Aydınlatma Metni ve Açık Rıza Beyanı",
    category: "Uyum ve Veri",
    summary:
      "6698 sayılı KVKK kapsamında veri sorumlusu bildirimi, işleme amaçları, aktarım çerçevesi, ilgili kişi hakları ve açık rıza onayı.",
    badge: "6698 Sayılı Kanun",
    clauseEstimate: "7–9 Madde",
    hasPaymentSchedule: false,
  },
];

export function getTemplateCatalog(locale: AppLocale = "tr"): readonly TemplateMeta[] {
  return locale === "en" ? TEMPLATE_CATALOG_EN : TEMPLATE_CATALOG;
}

export function getTemplateMeta(
  id: TemplateId,
  locale: AppLocale = "tr"
): TemplateMeta {
  const catalog = getTemplateCatalog(locale);
  return catalog.find((t) => t.id === id) ?? catalog[0]!;
}

export function recalcMilestonesTotal(milestones: MilestoneItem[]): number {
  return Math.round(
    milestones.reduce((sum, item) => sum + (Number.isFinite(item.amount) ? item.amount : 0), 0) *
      100
  ) / 100;
}

export function syncMilestoneAmountsFromTotal(
  milestones: MilestoneItem[],
  totalAmount: number
): MilestoneItem[] {
  if (milestones.length === 0) return [];
  const safeTotal = Number.isFinite(totalAmount) && totalAmount >= 0 ? totalAmount : 0;
  let allocated = 0;
  return milestones.map((item, idx) => {
    if (idx === milestones.length - 1) {
      const remainder = Math.max(0, Math.round((safeTotal - allocated) * 100) / 100);
      return { ...item, amount: remainder };
    }
    const amt = Math.round(((safeTotal * item.percent) / 100) * 100) / 100;
    allocated += amt;
    return { ...item, amount: amt };
  });
}

function makeRefNo(templateId: TemplateId): string {
  const prefixMap: Record<TemplateId, string> = {
    "freelance-yazilim": "YZL",
    "grafik-uiux": "TSR",
    "gizlilik-nda": "NDA",
    "teslim-tutanagi": "TSL",
    "bakim-destek": "BKM",
    "kvkk-aydinlatma": "KVK",
  };
  return `BZK-2026-${prefixMap[templateId]}-042`;
}

export function createDocumentFromTemplate(
  templateId: TemplateId,
  locale: AppLocale = "tr"
): ContractDocument {
  if (locale === "en") {
    return createEnglishDocumentFromTemplate(templateId);
  }
  const baseDate = "2026-12-14";
  const startDate = "2026-12-16";
  const deliveryDate = "2027-02-15";

  const baseProvider = {
    roleLabel: "HİZMET VEREN (YÜKLENİCİ)",
    fullName: "Bozkır Yazılım ve Tasarım Atölyesi",
    taxId: "1234567890",
    taxOffice: "Konya Meram Vergi Dairesi",
    address: "Selçuklu / Konya",
    email: "iletisim@ornek-atolye.com",
    phone: "+90 532 000 00 00",
    iban: "TR12 0006 1005 1978 6457 8413 26",
    representative: "Deniz Çınar Güven",
  };

  const baseClient = {
    roleLabel: "HİZMET ALAN (MÜŞTERİ)",
    fullName: "Anadolu Teknoloji A.Ş.",
    taxId: "9876543210",
    taxOffice: "Çankaya Vergi Dairesi",
    address: "Çankaya / Ankara",
    email: "hukuk@ornek-kurum.com.tr",
    phone: "+90 312 000 00 00",
    iban: "",
    representative: "Selin Kaya (Genel Müdür)",
  };

  const emptySig = (signerTitle: string) => ({
    mode: "none" as const,
    dataUrl: null,
    typedName: "",
    typedStyle: 0 as const,
    stampDataUrl: null,
    confirmedAt: null,
    signerTitle,
  });

  const baseProtections = {
    ipTransfer: { enabled: true, timing: "full-payment" as const },
    revisionLimit: { enabled: true, freeRounds: 2, extraRoundFee: 4500 },
    nonCompete: { enabled: false, months: 12 },
    confidentiality: { enabled: true, years: 3 },
    forceMajeure: { enabled: true },
    latePenalty: { enabled: false, dailyPermille: 2 },
    terminationNotice: { enabled: true, noticeDays: 15 },
    jurisdiction: { enabled: true, city: "İstanbul" },
  };

  switch (templateId) {
    case "freelance-yazilim":
      return {
        id: `doc-${templateId}`,
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "FREELANCE YAZILIM, WEB VE MOBİL UYGULAMA GELİŞTİRME SÖZLEŞMESİ",
        subtitle: "Özel Yazılım Geliştirme, Teslimat ve Fikri Mülkiyet Çerçevesi",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate,
        projectName: "Kurumsal Müşteri Portalı ve Mobil Web Uygulaması (v1.0)",
        scopeSummary:
          "Hizmet Veren, Hizmet Alan'ın belirlediği teknik gereksinimler doğrultusunda modern web arayüzü, yönetim paneli, REST API entegrasyonu ve üretim ortamı kurulumunu gerçekleştirerek çalışır halde teslim etmeyi taahhüt eder.",
        deliverables: [
          "Teknik mimari dokümanı ve etkileşimli arayüz ekranları (Responsive Web & PWA)",
          "Kimlik doğrulama, rol bazlı yetkilendirme ve veri tabanı şeması",
          "Otomatik birim/entegrasyon testleri ve üretim sunucusu dağıtım kılavuzu",
          "Kaynak kod deposu devri ve 30 günlük kritik hata (bug-fix) destek süresi",
        ],
        currency: "TRY",
        vatMode: "haric",
        totalAmount: 120000,
        milestones: [
          {
            id: "ms-1",
            title: "Ön Ödeme (Kapora) ve Proje Başlangıcı",
            percent: 40,
            amount: 48000,
            dueCondition: "Sözleşmenin imzalanmasını takip eden 3 iş günü içinde",
          },
          {
            id: "ms-2",
            title: "Beta Sürüm ve Test Ortamı Teslimi",
            percent: 30,
            amount: 36000,
            dueCondition: "Test ortamının açılması ve ara onayın verilmesi üzerine",
          },
          {
            id: "ms-3",
            title: "Canlıya Geçiş ve Kaynak Kod Devri",
            percent: 30,
            amount: 36000,
            dueCondition: "Kesin kabul tutanağının imzalanması ile birlikte",
          },
        ],
        provider: baseProvider,
        client: baseClient,
        protections: baseProtections,
        customClauses: [],
        providerSignature: emptySig("Hizmet Veren / Yüklenici Yetkilisi"),
        clientSignature: emptySig("Hizmet Alan / Müşteri Yetkilisi"),
        notes: "",
      };

    case "grafik-uiux":
      return {
        id: `doc-${templateId}`,
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "GRAFİK, MARKA VE UI/UX TASARIM HİZMET SÖZLEŞMESİ",
        subtitle: "Kurumsal Kimlik, Dijital Ürün Arayüzü ve Tasarım Sistemi",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate: "2027-01-25",
        projectName: "Marka Yenileme ve Figma UI/UX Tasarım Sistemi",
        scopeSummary:
          "Hizmet Veren, Hizmet Alan'ın marka stratejisi doğrultusunda logo, tipografi kılavuzu, renk paleti, bileşen kütüphanesi ve temel kullanıcı akış ekranlarını vektörel ve geliştiriciye teslim edilebilir (handoff) formatta hazırlar.",
        deliverables: [
          "Ana logo, monokrom varyasyonlar ve 24 sayfalık Marka Kullanım Kılavuzu (PDF/SVG)",
          "Figma üzerinde değişken (token) tabanlı UI bileşen kütüphanesi (Açık & Koyu tema)",
          "Masaüstü ve mobil kırılımlarda 18 temel ürün ekranı ve tıklanabilir prototip",
          "Sosyal medya ve sunum şablon kitleri (düzenlenebilir kaynak dosyalar)",
        ],
        currency: "TRY",
        vatMode: "haric",
        totalAmount: 75000,
        milestones: [
          {
            id: "ms-1",
            title: "Başlangıç ve Keşif Ön Ödemesi",
            percent: 50,
            amount: 37500,
            dueCondition: "Sözleşme imzası ile birlikte",
          },
          {
            id: "ms-2",
            title: "Final Kaynak Dosyaların Teslimi",
            percent: 50,
            amount: 37500,
            dueCondition: "Onaylı Figma ve vektörel dosyaların devri öncesinde",
          },
        ],
        provider: baseProvider,
        client: baseClient,
        protections: {
          ...baseProtections,
          revisionLimit: { enabled: true, freeRounds: 3, extraRoundFee: 3000 },
        },
        customClauses: [],
        providerSignature: emptySig("Tasarımcı / Hizmet Veren"),
        clientSignature: emptySig("Müşteri / Hizmet Alan Yetkilisi"),
        notes: "",
      };

    case "gizlilik-nda":
      return {
        id: `doc-${templateId}`,
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "KARŞILIKLI GİZLİLİK VE SIR SAKLAMA SÖZLEŞMESİ (NDA)",
        subtitle: "Ticari Sır, Teknik Bilgi ve Kaynak Kod Koruma Protokolü",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate: "2029-12-14",
        projectName: "Potansiyel Yazılım ve Teknoloji İş Birliği Görüşmeleri",
        scopeSummary:
          "Taraflar, olası ticari ve teknik iş birliği değerlendirmesi kapsamında birbirleriyle yazılı, sözlü veya dijital ortamda paylaşacakları gizli bilgi, yazılım mimarisi, müşteri listesi, fiyatlandırma ve ticari sırların korunmasına ilişkin hak ve yükümlülüklerini düzenler.",
        deliverables: [
          "Yazılı, elektronik veya sözlü aktarılan tüm teknik dokümanlar ve kaynak kodlar",
          "Müşteri, tedarikçi, fiyatlandırma, finansal tablo ve iş modeli verileri",
          "Erişim anahtarları, test ortamı kimlik bilgileri ve henüz kamuya açıklanmamış ürün yol haritaları",
        ],
        currency: "TRY",
        vatMode: "muaf",
        totalAmount: 0,
        milestones: [],
        provider: { ...baseProvider, roleLabel: "1. TARAF (BİLGİ PAYLAŞAN / ALAN)" },
        client: { ...baseClient, roleLabel: "2. TARAF (BİLGİ PAYLAŞAN / ALAN)" },
        protections: {
          ipTransfer: { enabled: false, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          nonCompete: { enabled: true, months: 12 },
          confidentiality: { enabled: true, years: 5 },
          forceMajeure: { enabled: true },
          latePenalty: { enabled: false, dailyPermille: 2 },
          terminationNotice: { enabled: true, noticeDays: 30 },
          jurisdiction: { enabled: true, city: "Ankara" },
        },
        customClauses: [],
        providerSignature: emptySig("1. Taraf Yetkili İmza"),
        clientSignature: emptySig("2. Taraf Yetkili İmza"),
        notes: "",
      };

    case "teslim-tutanagi":
      return {
        id: `doc-${templateId}`,
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "PROJE / İŞ TESLİM VE KESİN KABUL TUTANAĞI",
        subtitle: "Tamamlanan İş Kalemlerinin Devir, İnceleme ve Kesin Kabul Kaydı",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate: "2026-10-01",
        deliveryDate: baseDate,
        projectName: "Kurumsal Web Platformu v1.0 Teslimatı",
        scopeSummary:
          "İşbu tutanak, taraflar arasında yürütülen proje kapsamındaki tüm yazılım, tasarım, dokümantasyon ve erişim bilgilerinin Hizmet Alan tarafından incelenerek eksiksiz ve çalışır vaziyette teslim alındığını kayıt altına alır.",
        deliverables: [
          "Üretim sunucusunda canlı çalışan uygulama ve SSL/alan adı doğrulaması",
          "Git kaynak kod deposu yönetici erişimi ve ortam değişkenleri (.env) şablonu",
          "Yönetici kullanım kılavuzu ve teknik kurulum notları",
          "Test raporu ve açık kritik hata bulunmadığına dair kontrol listesi",
        ],
        currency: "TRY",
        vatMode: "dahil",
        totalAmount: 120000,
        milestones: [
          {
            id: "ms-1",
            title: "Önceki Aşamalarda Tahsil Edilen Tutar",
            percent: 70,
            amount: 84000,
            dueCondition: "Ödendi ve mahsup edildi",
          },
          {
            id: "ms-2",
            title: "Kesin Kabul Sonrası Kalan Bakiye",
            percent: 30,
            amount: 36000,
            dueCondition: "İşbu tutanak imzasından itibaren 5 iş günü içinde",
          },
        ],
        provider: { ...baseProvider, roleLabel: "TESLİM EDEN (YÜKLENİCİ)" },
        client: { ...baseClient, roleLabel: "TESLİM ALAN (MÜŞTERİ)" },
        protections: {
          ipTransfer: { enabled: true, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          nonCompete: { enabled: false, months: 12 },
          confidentiality: { enabled: true, years: 2 },
          forceMajeure: { enabled: false },
          latePenalty: { enabled: false, dailyPermille: 2 },
          terminationNotice: { enabled: false, noticeDays: 15 },
          jurisdiction: { enabled: true, city: "İstanbul" },
        },
        customClauses: [],
        providerSignature: emptySig("Teslim Eden Yetkili"),
        clientSignature: emptySig("Teslim Alan Yetkili"),
        notes: "",
      };

    case "bakim-destek":
      return {
        id: `doc-${templateId}`,
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "AYLIK BAKIM, SUNUCU VE TEKNİK DESTEK SÖZLEŞMESİ",
        subtitle: "Sürekli Sistem İzleme, Güvenlik Yamaları ve SLA Müdahale Çerçevesi",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate,
        deliveryDate: "2027-12-15",
        projectName: "Üretim Sunucuları, Web Uygulaması ve Veri Tabanı Aylık Bakım Paketi",
        scopeSummary:
          "Hizmet Veren, Hizmet Alan'a ait canlı sistemlerin kesintisiz çalışması için aylık rutin güvenlik güncellemeleri, otomatik günlük yedekleme doğrulaması, çalışma süresi (uptime) izleme ve tanımlı saat kotası dâhilinde teknik destek hizmeti sunar.",
        deliverables: [
          "7/24 otomatik çalışma süresi izleme ve kritik kesintilerde 4 saat içinde ilk müdahale (SLA)",
          "Aylık bağımlılık, işletim sistemi ve güvenlik yaması güncellemeleri",
          "Haftalık yedekleme geri yükleme testi ve aylık sistem sağlık raporu",
          "Aylık 8 saate kadar küçük iyileştirme ve teknik danışmanlık kotası",
        ],
        currency: "TRY",
        vatMode: "haric",
        totalAmount: 18500,
        milestones: [
          {
            id: "ms-1",
            title: "Aylık Sabit Bakım ve SLA Hizmet Bedeli",
            percent: 100,
            amount: 18500,
            dueCondition: "Her ayın ilk 5 iş günü içinde peşin olarak",
          },
        ],
        provider: baseProvider,
        client: baseClient,
        protections: {
          ...baseProtections,
          ipTransfer: { enabled: false, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          terminationNotice: { enabled: true, noticeDays: 30 },
        },
        customClauses: [],
        providerSignature: emptySig("Teknik Destek Sağlayıcı"),
        clientSignature: emptySig("Hizmet Alan Kurum Yetkilisi"),
        notes: "",
      };

    case "kvkk-aydinlatma":
      return {
        id: `doc-${templateId}`,
        referenceNo: makeRefNo(templateId),
        templateId,
        title: "KVKK AYDINLATMA METNİ VE AÇIK RIZA BEYANI",
        subtitle: "6698 Sayılı Kişisel Verilerin Korunması Kanunu Kapsamında Bilgilendirme",
        status: "taslak",
        font: "serif",
        contractDate: baseDate,
        startDate: baseDate,
        deliveryDate: baseDate,
        projectName: "Dijital Hizmet, Müşteri İletişimi ve Sözleşme Süreçleri",
        scopeSummary:
          "6698 sayılı Kişisel Verilerin Korunması Kanunu ('KVKK') uyarınca veri sorumlusu sıfatıyla hareket eden kurum, ilgili kişilerin kimlik, iletişim, işlem güvenliği ve müşteri işlem verilerinin hangi amaçlarla işlendiğini, aktarım sınırlarını ve Kanun'un 11. maddesindeki haklarını işbu metin ile açıklar.",
        deliverables: [
          "Kimlik Verileri: Ad, soyad, imza ve yetkili kişi bilgisi",
          "İletişim Verileri: E-posta adresi, telefon numarası ve yazışma adresi",
          "Finans ve Sözleşme Verileri: Vergi kimlik/TC numarası, fatura ve IBAN kayıtları",
          "İşlem Güvenliği Verileri: Belge doğrulama zaman damgası ve bütünlük özeti (SHA-256)",
        ],
        currency: "TRY",
        vatMode: "muaf",
        totalAmount: 0,
        milestones: [],
        provider: {
          ...baseProvider,
          roleLabel: "VERİ SORUMLUSU",
        },
        client: {
          ...baseClient,
          roleLabel: "İLGİLİ KİŞİ (VERİ SAHİBİ)",
          fullName: "Ayşe Yılmaz",
          taxId: "10000000146",
          taxOffice: "",
          representative: "Ayşe Yılmaz",
        },
        protections: {
          ipTransfer: { enabled: false, timing: "full-payment" },
          revisionLimit: { enabled: false, freeRounds: 2, extraRoundFee: 0 },
          nonCompete: { enabled: false, months: 12 },
          confidentiality: { enabled: true, years: 5 },
          forceMajeure: { enabled: false },
          latePenalty: { enabled: false, dailyPermille: 2 },
          terminationNotice: { enabled: false, noticeDays: 15 },
          jurisdiction: { enabled: true, city: "Ankara" },
        },
        customClauses: [],
        providerSignature: emptySig("Veri Sorumlusu Yetkilisi"),
        clientSignature: emptySig("İlgili Kişi (Okudum, Anladım, Onaylıyorum)"),
        notes: "",
      };
  }
}

export function buildRenderedClauses(doc: ContractDocument): RenderedClause[] {
  const meta = getTemplateMeta(doc.templateId, doc.locale ?? "tr");
  if (doc.locale === "en") {
    return buildEnglishRenderedClauses(doc, meta.hasPaymentSchedule);
  }
  const clauses: Omit<RenderedClause, "number">[] = [];

  const pName = doc.provider.fullName.trim() || "[Hizmet Veren Unvanı]";
  const cName = doc.client.fullName.trim() || "[Hizmet Alan Unvanı]";
  const pRole = doc.provider.roleLabel || "HİZMET VEREN";
  const cRole = doc.client.roleLabel || "HİZMET ALAN";

  // 1. Parties Clause
  clauses.push({
    key: "parties",
    title: "TARAFLAR VE TEBLİGAT ADRESLERİ",
    category: "core",
    paragraphs: [
      `İşbu "${doc.title}", bir tarafta ${doc.provider.address || "[Adres]"} adresinde mukim ${pName} (Vergi/TC No: ${doc.provider.taxId || "—"}, Vergi Dairesi: ${doc.provider.taxOffice || "—"}; bundan böyle "${pRole}" olarak anılacaktır) ile diğer tarafta ${doc.client.address || "[Adres]"} adresinde mukim ${cName} (Vergi/TC No: ${doc.client.taxId || "—"}, Vergi Dairesi: ${doc.client.taxOffice || "—"}; bundan böyle "${cRole}" olarak anılacaktır) arasında ${formatDateTR(doc.contractDate)} tarihinde serbest iradeleriyle akdedilmiştir.`,
      `Taraflar yukarıda yazılı adreslerin ve elektronik posta hesaplarının (${doc.provider.email || "—"} ve ${doc.client.email || "—"}) geçerli tebligat ve yazışma adresleri olduğunu, adres değişikliği 7 (yedi) gün içinde yazılı olarak bildirilmedikçe bu adreslere yapılacak bildirimlerin geçerli sayılacağını kabul ederler.`,
    ],
  });

  // 2. Subject & Scope Clause
  const deliverablesList = doc.deliverables
    .filter((d) => d.trim().length > 0)
    .map((d, i) => `${String.fromCharCode(97 + (i % 26))}) ${d.trim()}`)
    .join(" ");

  if (doc.templateId === "kvkk-aydinlatma") {
    clauses.push({
      key: "scope",
      title: "İŞLENEN KİŞİSEL VERİLER VE İŞLEME AMAÇLARI",
      category: "core",
      paragraphs: [
        `${doc.scopeSummary.trim() || "Veri sorumlusu tarafından kişisel veriler hukuka ve dürüstlük kurallarına uygun olarak işlenir."}`,
        `Aydınlatma kapsamındaki proje / süreç: "${doc.projectName || "Genel Hizmet Süreci"}". İşlenen veri kategorileri: ${deliverablesList || "Kimlik ve iletişim verileri."}`,
        `Kişisel veriler; sözleşmenin kurulması ve ifası, yasal yükümlülüklerin yerine getirilmesi, faturalandırma ve bilgi güvenliği süreçlerinin yürütülmesi amaçlarıyla KVKK madde 5 ve 6'daki hukuki sebeplere dayanarak işlenir.`,
      ],
    });
    clauses.push({
      key: "kvkk-rights",
      title: "İLGİLİ KİŞİNİN HAKLARI VE AÇIK RIZA BEYANI",
      category: "core",
      paragraphs: [
        `İlgili kişi, KVKK'nın 11. maddesi uyarınca veri sorumlusuna (${doc.provider.email || "belirtilen e-posta"}) başvurarak kişisel verilerinin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, düzeltilmesini veya silinmesini isteme ve kanuna aykırı işleme sebebiyle zararın giderilmesini talep etme haklarına sahiptir.`,
        `Açık Rıza Beyanı: Yukarıdaki aydınlatma metnini okuduğumu, anladığımı ve belirtilen kapsam dâhilinde kişisel verilerimin işlenmesine özgür irademle açık rıza verdiğimi beyan ederim.`,
      ],
    });
  } else if (doc.templateId === "gizlilik-nda") {
    clauses.push({
      key: "scope",
      title: "SÖZLEŞMENİN KONUSU VE GİZLİ BİLGİNİN TANIMI",
      category: "core",
      paragraphs: [
        `${doc.scopeSummary.trim()}`,
        `İş birliği konusu: "${doc.projectName || "Proje Görüşmeleri"}". Gizli Bilgi kapsamına özellikle şu unsurlar dâhildir: ${deliverablesList || "Tarafların paylaştığı her türlü ticari ve teknik kayıt."}`,
        `Kamuya halihazırda açık olan, karşı tarafın ihlali olmaksızın kamuya mal olan veya yasal mercilerin kesin emriyle açıklanması zorunlu tutulan bilgiler gizlilik yükümlülüğünün istisnasını oluşturur.`,
      ],
    });
  } else if (doc.templateId === "teslim-tutanagi") {
    clauses.push({
      key: "scope",
      title: "TESLİM EDİLEN İŞ KALEMLERİ VE KESİN KABUL BEYANI",
      category: "core",
      paragraphs: [
        `${doc.scopeSummary.trim()}`,
        `Teslim konusu proje: "${doc.projectName || "Proje Teslimatı"}". Başlangıç tarihi ${formatDateTR(doc.startDate)}, teslim ve kabul tarihi ${formatDateTR(doc.deliveryDate)} olarak kayda geçirilmiştir.`,
        `Teslim alınan ve doğrulanan kalemler: ${deliverablesList || "Sözleşme ekinde yer alan tüm iş kalemleri."}`,
        `${cRole}, yukarıda listelenen teslimatları inceleyip test ettiğini, sözleşmeye uygun ve çalışır durumda teslim aldığını ve işbu proje için kesin kabul verdiğini beyan eder.`,
      ],
    });
  } else {
    clauses.push({
      key: "scope",
      title: "SÖZLEŞMENİN KONUSU, TESLİMAT KAPSAMI VE TAKVİM",
      category: "core",
      paragraphs: [
        `İşbu sözleşmenin konusu, "${doc.projectName || "[Proje Adı]"}" işi kapsamında ${doc.scopeSummary.trim() || "tanımlanan profesyonel hizmetlerin yerine getirilmesidir."}`,
        `Planlanan çalışma takvimi: Proje başlangıç tarihi ${formatDateTR(doc.startDate)}, öngörülen nihai teslim tarihi ${formatDateTR(doc.deliveryDate)} olarak belirlenmiştir.`,
        `Temel teslimat kalemleri şunlardır: ${deliverablesList || "Taraflarca yazılı olarak onaylanan iş kapsamı."}`,
      ],
    });
  }

  // 3. Payment & Fee Schedule (for templates that include payment)
  if (meta.hasPaymentSchedule || doc.totalAmount > 0) {
    const formattedTotal = formatCurrencyTR(doc.totalAmount, doc.currency);
    const wordsTotal = numberToTurkishCurrencyWords(doc.totalAmount, doc.currency);
    const vatLabel = formatVatModeTR(doc.vatMode);
    const ibanLine = doc.provider.iban
      ? `Tüm ödemeler ${pRole}'in ${doc.provider.iban} numaralı banka hesabına EFT/Havale yoluyla ve yasal fatura/serbest meslek makbuzu karşılığında yapılacaktır.`
      : `Tüm ödemeler ${pRole}'in yazılı olarak bildireceği banka hesabına yasal belge karşılığında yapılacaktır.`;

    const paymentParagraphs = [
      `İşbu sözleşme kapsamındaki toplam hizmet bedeli ${formattedTotal} (Yalnız ${wordsTotal}) olup tutar ${vatLabel} olarak belirlenmiştir.`,
      ibanLine,
    ];

    if (doc.milestones.length > 0) {
      const msTotal = recalcMilestonesTotal(doc.milestones);
      const msSummary = doc.milestones
        .map(
          (m, idx) =>
            `${idx + 1}. Aşama (${m.title}): %${m.percent} — ${formatCurrencyTR(m.amount, doc.currency)} (${m.dueCondition})`
        )
        .join("; ");
      paymentParagraphs.push(
        `Ödeme takvimi toplam ${formatCurrencyTR(msTotal, doc.currency)} üzerinden aşağıdaki aşamalara bölünmüştür: ${msSummary}.`
      );
    }

    clauses.push({
      key: "payment",
      title:
        doc.templateId === "bakim-destek"
          ? "AYLIK HİZMET BEDELİ VE FATURALANDIRMA"
          : "ÜCRET, VERGİLENDİRME VE ÖDEME TAKVİMİ",
      category: "core",
      paragraphs: paymentParagraphs,
    });
  }

  // 4. Dynamic Protection Modules (auto-renumbered cleanly!)
  if (doc.protections.revisionLimit.enabled) {
    const extraFee = formatCurrencyTR(
      doc.protections.revisionLimit.extraRoundFee,
      doc.currency
    );
    clauses.push({
      key: "prot-revision",
      title: "REVİZYON HAKKI VE KAPSAM DIŞI TALEPLER",
      category: "protection",
      paragraphs: [
        `Teslimat kapsamındaki onaylı işler için toplam ${doc.protections.revisionLimit.freeRounds} (yazıyla ${doc.protections.revisionLimit.freeRounds}) tur ücretsiz revizyon hakkı tanınır. Her revizyon turu, ${cRole} tarafından maddeler halinde tek bir toplu geri bildirim olarak iletilir.`,
        `Belirlenen ücretsiz revizyon sınırını aşan değişiklikler veya başlangıç kapsamı dışındaki yeni özellik talepleri ek iş sayılır; her ilave revizyon turu ${extraFee} (${formatVatModeTR(doc.vatMode)}) üzerinden ayrıca fiyatlandırılır ve teslim takvimine makul süre eklenir.`,
      ],
    });
  }

  if (doc.protections.ipTransfer.enabled) {
    const timingText =
      doc.protections.ipTransfer.timing === "full-payment"
        ? `sözleşme kapsamındaki toplam hizmet bedelinin eksiksiz ve tam olarak ödenmesini takiben`
        : `ilgili çalışmanın ${cRole}'e fiilen teslim edildiği anda`;
    clauses.push({
      key: "prot-ip",
      title: "FİKRİ MÜLKİYET HAKLARI VE KAYNAK KOD DEVRİ",
      category: "protection",
      paragraphs: [
        `5846 sayılı Fikir ve Sanat Eserleri Kanunu uyarınca işbu proje için özgün olarak üretilen yazılım kaynak kodları, tasarım dosyaları ve dokümantasyon üzerindeki mali haklar (işleme, çoğaltma, yayma ve umuma iletim), ${timingText} ${cRole}'e devredilir.`,
        `${pRole}'in daha önceden geliştirdiği genel amaçlı kütüphaneler, açık kaynaklı üçüncü parti paketler ve yeniden kullanılabilir teknik araçlar kendi lisanslarına tabi olup ${cRole}'e bu proje kapsamında süresiz kullanım lisansı sağlanır.`,
      ],
    });
  }

  if (doc.protections.confidentiality.enabled) {
    clauses.push({
      key: "prot-confidentiality",
      title: "GİZLİLİK VE TİCARİ SIR YÜKÜMLÜLÜĞÜ",
      category: "protection",
      paragraphs: [
        `Taraflar, işbu sözleşmenin ifası sırasında öğrendikleri teknik verileri, kaynak kodları, kullanıcı bilgilerini ve ticari sırları karşı tarafın yazılı izni olmaksızın üçüncü kişilerle paylaşamaz ve sözleşme amacı dışında kullanamaz.`,
        `Bu gizlilik yükümlülüğü, sözleşmenin sona ermesinden veya feshinden itibaren ${doc.protections.confidentiality.years} (yazıyla ${doc.protections.confidentiality.years}) yıl süreyle yürürlükte kalmaya devam eder.`,
      ],
    });
  }

  if (doc.protections.nonCompete.enabled) {
    clauses.push({
      key: "prot-noncompete",
      title: "REKABET YASAĞI VE İŞ ORTAĞI AYARTMAMA",
      category: "protection",
      paragraphs: [
        `Taraflar, işbu sözleşme süresince ve sona ermesini takip eden ${doc.protections.nonCompete.months} ay boyunca birbirlerinin doğrudan proje ekibinde yer alan personelini veya işbu sözleşme aracılığıyla tanışılan münhasır müşterilerini karşı tarafın yazılı onayı olmaksızın doğrudan istihdam etmemeyi veya sözleşme dışı iş ilişkisine yönlendirmemeyi kabul eder.`,
      ],
    });
  }

  if (doc.protections.latePenalty.enabled) {
    clauses.push({
      key: "prot-late-penalty",
      title: "GECİKME VE TEMERRÜT KOŞULLARI",
      category: "protection",
      paragraphs: [
        `Mücbir sebepler veya karşı taraftan kaynaklanan onay/içerik gecikmeleri haricinde, kararlaştırılan teslimatın veya vadesi gelen ödemenin gecikmesi halinde geciken her gün için ilgili aşama bedelinin binde ${doc.protections.latePenalty.dailyPermille} (‰${doc.protections.latePenalty.dailyPermille}) oranında gecikme cezası uygulanabilir. Toplam gecikme cezası hiçbir hâlde sözleşme toplam bedelinin %10'unu aşamaz.`,
      ],
    });
  }

  if (doc.protections.forceMajeure.enabled) {
    clauses.push({
      key: "prot-force-majeure",
      title: "MÜCBİR SEBEPLER",
      category: "protection",
      paragraphs: [
        `Doğal afetler, yangın, savaş, salgın hastalık, yaygın altyapı/enerji kesintileri, kanuni grevler veya kamu otoritesince alınan zorunlu kararlar gibi tarafların kontrolü dışında gelişen mücbir sebeplerin ortaya çıkması halinde ilgili taraf durumu 5 (beş) iş günü içinde yazılı olarak bildirir.`,
        `Mücbir sebep süresince tarafların etkilenen yükümlülükleri askıya alınır; mücbir sebebin 30 (otuz) günden uzun sürmesi durumunda taraflardan her biri o tarihe kadar tamamlanan işlerin bedeli ödenmek kaydıyla sözleşmeyi tazminatsız feshedebilir.`,
      ],
    });
  }

  if (doc.protections.terminationNotice.enabled) {
    clauses.push({
      key: "prot-termination",
      title: "CAYMA, FESİH VE BİLDİRİM SÜRESİ",
      category: "protection",
      paragraphs: [
        `Taraflardan her biri, karşı tarafa en az ${doc.protections.terminationNotice.noticeDays} gün önceden yazılı bildirimde bulunmak kaydıyla sözleşmeyi haklı sebeple veya karşılıklı mutabakatla feshedebilir.`,
        `Fesih halinde, fesih bildiriminin ulaştığı tarihe kadar tamamlanmış ve onaylanmış aşamaların hizmet bedelleri ile belgelendirilmiş üçüncü parti masraflar ${pRole}'e ödenir; tamamlanmamış bölümler için alınan fazla ön ödemeler varsa 7 iş günü içinde iade edilir.`,
      ],
    });
  }

  // 5. User Custom Clauses
  for (const custom of doc.customClauses) {
    const cleanTitle = custom.title.trim();
    const cleanParas = custom.paragraphs.map((p) => p.trim()).filter(Boolean);
    if (!cleanTitle && cleanParas.length === 0) continue;
    clauses.push({
      key: `custom-${custom.id}`,
      title: (cleanTitle || "ÖZEL HÜKÜM").toLocaleUpperCase("tr-TR"),
      category: "custom",
      paragraphs:
        cleanParas.length > 0
          ? cleanParas
          : ["Taraflar işbu özel hüküm üzerinde mutabık kalmışlardır."],
    });
  }

  // 6. Jurisdiction & Enforcement Clause
  const enforcementParagraphs: string[] = [];
  if (doc.protections.jurisdiction.enabled) {
    const city = doc.protections.jurisdiction.city || "İstanbul";
    enforcementParagraphs.push(
      `İşbu sözleşmenin yorumlanmasından ve uygulanmasından doğabilecek her türlü uyuşmazlığın çözümünde Türkiye Cumhuriyeti kanunları uygulanır; ${city} Mahkemeleri ve İcra Daireleri yetkilidir.`
    );
  }
  enforcementParagraphs.push(
    `İşbu belge toplam ${clauses.length + 1} (yazıyla ${clauses.length + 1}) maddeden ibaret olup ${formatDateTR(doc.contractDate)} tarihinde taraflarca okunarak iki nüsha ve/veya SHA-256 kriptografik bütünlük özetiyle dijital olarak onaylanmıştır.`
  );

  clauses.push({
    key: "jurisdiction-final",
    title: doc.protections.jurisdiction.enabled
      ? "UYUŞMAZLIKLARIN ÇÖZÜMÜ, YETKİLİ MAHKEME VE YÜRÜRLÜK"
      : "YÜRÜRLÜK VE İMZA",
    category: "core",
    paragraphs: enforcementParagraphs,
  });

  return clauses.map((c, idx) => ({
    ...c,
    number: idx + 1,
  }));
}

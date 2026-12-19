import type { AppLocale } from "../types/contract";

const LOCALE_STORAGE_KEY = "bozkir-sozlesme-locale";

export function getInitialLocale(): AppLocale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "tr" || saved === "en") return saved;
  } catch {
    // ignore storage errors
  }
  return "tr";
}

export function persistLocale(locale: AppLocale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
    document.title =
      locale === "en"
        ? "BozkırEdu × KonPLR Contract Studio — Offline Contract Templates, Signatures & SHA-256 Integrity Digest"
        : "BozkırEdu Sözleşme Stüdyosu — Türkçe Sözleşme Şablonu, İmza ve SHA-256 Bütünlük Özeti";
  }
}

export interface UiStrings {
  skipToContent: string;
  nav: {
    ariaMain: string;
    brandBackAria: string;
    templates: string;
    studio: string;
    diff: string;
    verify: string;
    selectTemplateAria: string;
    selectTemplateTitle: string;
    statusCycleTitle: string;
    statusDraft: string;
    statusReview: string;
    statusSigned: string;
    fontGroupAria: string;
    fontSerif: string;
    fontSans: string;
    undoAria: string;
    redoAria: string;
    aiAssistant: string;
    aiAssistantTitle: string;
    lowRamOnAria: string;
    lowRamOffAria: string;
    lowRamOnTitle: string;
    lowRamOffTitle: string;
    toggleThemeAria: string;
    toggleThemeTitle: string;
    downloadPdf: string;
    languageSwitchAria: string;
  };
  mobile: {
    configurator: string;
    preview: string;
  };
  landing: {
    badgeOffline: string;
    badgeCrypto: string;
    badgeLicense: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaOpenStudio: string;
    ctaVerify: string;
    ctaDiff: string;
    templatesHeading: string;
    templatesSubtitle: string;
    startWithTemplate: string;
    capabilitiesAria: string;
    cap1Title: string;
    cap1Desc: string;
    cap2Title: string;
    cap2Desc: string;
    cap3Title: string;
    cap3Desc: string;
    disclaimerAria: string;
    disclaimerLabel: string;
    disclaimerBody: string;
    privacyNoteLabel: string;
    privacyNoteBody: string;
    developerLabel: string;
    licenseShort: string;
    mtalLink: string;
  };
  config: {
    sectionAria: string;
    tablistAria: string;
    tabs: {
      taraflar: string;
      kapsam: string;
      ucret: string;
      koruma: string;
      maddeler: string;
      imza: string;
    };
    profilesTitle: string;
    profilesDesc: string;
    saveProfile: string;
    profileSaved: string;
    deleteProfileAria: (label: string) => string;
    fullNameLabel: string;
    clientFullNameLabel: string;
    taxIdLabel: string;
    taxOfficeLabel: string;
    addressLabel: string;
    emailLabel: string;
    repLabel: string;
    ibanLabel: string;
    docTitleLabel: string;
    refNoLabel: string;
    contractDateLabel: string;
    startDateLabel: string;
    deliveryDateLabel: string;
    projectNameLabel: string;
    scopeSummaryLabel: string;
    deliverablesHeading: string;
    addDeliverable: string;
    newDeliverableDefault: string;
    deliverableItemAria: (n: number) => string;
    deleteDeliverableAria: (n: number) => string;
    totalAmountLabel: string;
    currencyLabel: string;
    currencyTry: string;
    currencyUsd: string;
    currencyEur: string;
    vatModeLabel: string;
    vatExcl: string;
    vatIncl: string;
    vatExempt: string;
    amountInWordsHeading: string;
    amountInWordsPrefix: string;
    milestonesHeading: string;
    milestoneSummaryRatio: string;
    milestoneSummarySum: string;
    syncToTotal: string;
    addMilestone: string;
    newMilestoneTitle: (n: number) => string;
    newMilestoneDue: string;
    noMilestonesEmpty: string;
    milestoneNameLabel: string;
    milestonePercentLabel: string;
    milestoneAmountLabel: string;
    milestoneDueLabel: string;
    deleteMilestoneAria: (title: string) => string;
    protectionsIntro: string;
    prot: {
      ipTitle: string;
      ipDesc: string;
      ipTimingLabel: string;
      ipFullPayment: string;
      ipDelivery: string;
      revTitle: string;
      revDesc: string;
      revRoundsLabel: string;
      revRoundsUnit: string;
      revExtraFeeLabel: string;
      confTitle: string;
      confDesc: string;
      confYearsLabel: string;
      confYearsUnit: string;
      ncTitle: string;
      ncDesc: string;
      ncMonthsLabel: string;
      ncMonthsUnit: string;
      lateTitle: string;
      lateDesc: string;
      lateRateLabel: string;
      lateRatePrefix: string;
      fmTitle: string;
      fmDesc: string;
      termTitle: string;
      termDesc: string;
      termDaysLabel: string;
      termDaysUnit: string;
      jurTitle: string;
      jurDesc: string;
      jurCityLabel: string;
    };
    customClausesHeading: string;
    customClausesDesc: string;
    addCustomClause: string;
    defaultCustomTitle: string;
    defaultCustomBody: string;
    noCustomClausesTitle: string;
    noCustomClausesDesc: string;
    customClauseTag: (n: number) => string;
    deleteBtn: string;
    deleteCustomClauseAria: (title: string) => string;
    customClauseTitleAria: (n: number) => string;
    customClauseBodyAria: (n: number) => string;
    customClauseTitlePlaceholder: string;
    customClauseBodyPlaceholder: string;
    baselineHeading: string;
    baselineDesc: string;
    updateBaseline: string;
    baselineUpdated: string;
    sealHeading: string;
    sealDescBefore: string;
    sealDescAfter: string;
    sealedBadge: string;
    sealingBtn: string;
    resealBtn: string;
    sealBtn: string;
    downloadJson: string;
    jsonDownloaded: string;
  };
  sig: {
    confirmedHint: string;
    unconfirmedHint: string;
    methodGroupAria: (party: string) => string;
    drawTab: string;
    typeTab: string;
    signerTitleLabel: string;
    signerTitlePlaceholder: string;
    canvasAria: (party: string) => string;
    inkBadge: string;
    clearBtn: string;
    confirmBtn: string;
    confirmedBtn: string;
    typedNameLabel: string;
    typedNamePlaceholder: string;
    previewAlt: (party: string) => string;
    uploadStamp: string;
    removeStamp: string;
    removeStampAria: string;
    uploadedStampAlt: string;
    styleNames: readonly [string, string, string, string];
  };
  a4: {
    previewAria: string;
    disclaimerShort: string;
    clauseCountUnit: string;
    pageCountUnit: string;
    unsealedPlaceholder: string;
    refLabel: string;
    dateLabel: string;
    statusLabel: string;
    statusSealed: string;
    statusReview: string;
    statusDraft: string;
    partySummaryAria: string;
    taxIdShort: string;
    articlePrefix: string;
    tableStage: string;
    tableCondition: string;
    tableShare: string;
    tableAmount: string;
    tableTotal: string;
    signaturesAria: string;
    signaturePlaceholder: string;
    signatureImgAlt: (role: string) => string;
    providerStampAlt: string;
    clientStampAlt: string;
    integrityHeading: string;
    verifiedBadge: string;
    verifyUrlLabel: string;
    pageLabel: (current: number, total: number) => string;
    qrTitle: string;
    qrAria: string;
    printDisclaimer: string;
  };
  verify: {
    badge: string;
    heading: string;
    subtitleBefore: string;
    subtitleAfter: string;
    testOriginalBtn: string;
    testTamperBtn: string;
    dropTitle: string;
    dropSubtitle: string;
    chooseFileBtn: string;
    loadedPackageLabel: string;
    parseErrorTitle: string;
    parseErrorBody: string;
    verdictValid: string;
    verdictTampered: string;
    openInStudio: string;
    expectedHashLabel: string;
    computedHashLabel: string;
    metaTitleRef: string;
    metaParties: string;
    metaSealSummary: string;
    metaDatePrefix: string;
    metaClausesAndSigs: (count: number, pSigned: boolean, cSigned: boolean) => string;
    manualToggle: string;
    manualAria: string;
    verifyTextBtn: string;
  };
  diff: {
    badge: string;
    heading: string;
    subtitle: string;
    setBaselineBtn: string;
    baselineSetBtn: string;
    backToStudio: string;
    changedClausesLabel: string;
    addedWordsStats: (words: number, clauses: number) => string;
    removedWordsStats: (words: number, clauses: number) => string;
    allClausesBtn: (n: number) => string;
    changedOnlyBtn: (n: number) => string;
    identicalTitle: string;
    identicalDesc: string;
    statusUnchanged: string;
    statusModified: string;
    statusAdded: string;
    statusRemoved: string;
    articleTag: (oldN?: number, newN?: number) => string;
  };
  ai: {
    title: string;
    subtitle: string;
    closeAria: string;
    taskPrompt: string;
    taskDraft: string;
    taskSummary: string;
    taskRisk: string;
    needLabelDraft: string;
    needLabelSummary: string;
    needLabelRisk: string;
    needPlaceholderDraft: string;
    needPlaceholderSummary: string;
    keylessTitle: string;
    copyPromptBtn: string;
    copiedPromptBtn: string;
    keylessDesc: string;
    byokTitle: string;
    apiKeyLabel: string;
    hideKeyAria: string;
    showKeyAria: string;
    modelLabel: string;
    refreshModelsBtn: string;
    runBtn: string;
    runningBtn: string;
    needKeyError: string;
    copyBlockedError: string;
    refreshError: string;
    runError: string;
    outputTitle: string;
    insertClauseBtn: string;
    insertedClauseBtn: string;
    defaultCustomTitle: string;
  };
}

const TR_STRINGS: UiStrings = {
  skipToContent: "Ana içeriğe geç",
  nav: {
    ariaMain: "Ana uygulama görünümleri",
    brandBackAria: "BozkırEdu × KonPLR Sözleşme Stüdyosu ana ekranına dön",
    templates: "Şablonlar",
    studio: "Stüdyo",
    diff: "Fark",
    verify: "Doğrula",
    selectTemplateAria: "Sözleşme şablonu seç",
    selectTemplateTitle: "Aktif şablonu değiştir",
    statusCycleTitle: "Sözleşme durumunu değiştir (Taslak → İncelemede → İmzalandı)",
    statusDraft: "Taslak",
    statusReview: "İncelemede",
    statusSigned: "İmzalandı ve Mühürlendi",
    fontGroupAria: "Belge yazı tipi seçimi",
    fontSerif: "Serif",
    fontSans: "Sans",
    undoAria: "Geri al (Ctrl+Z)",
    redoAria: "Yinele (Ctrl+Y)",
    aiAssistant: "Madde Asistanı",
    aiAssistantTitle: "İsteğe bağlı ücretsiz OpenRouter BYOK madde asistanı",
    lowRamOnAria: "Animasyonsuz ve Düşük RAM modu açık, kapatmak için tıklayın",
    lowRamOffAria: "Animasyonsuz ve Düşük RAM modunu aç",
    lowRamOnTitle: "Animasyonsuz / Düşük RAM Modu: Açık",
    lowRamOffTitle: "Animasyonsuz / Düşük RAM Modu: Kapalı",
    toggleThemeAria: "Temayı değiştir",
    toggleThemeTitle: "Temayı değiştir (Aydınlık / Koyu / Sıcak Kâğıt / Gece)",
    downloadPdf: "A4 PDF İndir",
    languageSwitchAria: "Uygulama dilini değiştir (Türkçe / English)",
  },
  mobile: {
    configurator: "Yapılandırıcı",
    preview: "A4 Önizleme",
  },
  landing: {
    badgeOffline: "Yerel Modda 0 KB Dış Veri • Çevrimdışı PWA",
    badgeCrypto: "Web Crypto SHA-256 Bütünlük Özeti",
    badgeLicense: "MIT Açık Kaynak • Reklamsız ve Filigransız",
    heroTitle: "BozkırEdu Sözleşme ve Resmi Tutanak Stüdyosu",
    heroSubtitle:
      "Yazılımcılar, tasarımcılar, serbest çalışanlar ve kurumlar için tarayıcıda çalışan dinamik maddeli Türkçe sözleşme şablonu stüdyosu. Çift taraflı el yazısı imza ekleyin, belgeye SHA-256 bütünlük özeti işleyin ve filigransız vektörel A4 PDF alın.",
    ctaOpenStudio: "Stüdyoyu Aç",
    ctaVerify: "Belge Doğrula (SHA-256)",
    ctaDiff: "Sürüm Farkı İncele",
    templatesHeading: "6 Kapsamlı Türkçe Sözleşme Şablonu",
    templatesSubtitle:
      "Bir şablon seçin; tarafları, ödeme takvimini ve koruma maddelerini canlı A4 kâğıdı üzerinde düzenleyin.",
    startWithTemplate: "Şablonla Başla",
    capabilitiesAria: "Öne çıkan stüdyo özellikleri",
    cap1Title: "Web Crypto SHA-256 Bütünlük Özeti ve Doğrulama Kapısı",
    cap1Desc:
      "Sözleşme metni, tutarlar ve imzalar tarayıcınızın yerleşik kriptografi motoruyla özetlenir. Sonradan tek bir virgül bile değiştirilse doğrulama kapısı değişikliği yakalar.",
    cap2Title: "Madde Bazlı Sürüm Farkı (Diff) İnceleyicisi",
    cap2Desc:
      "Müşteri revizesi geldiğinde İlk Taslak ile Güncel Taslak arasındaki eklenen ve silinen kelimeleri madde bazında yeşil ve kırmızı vurgularla inceleyin.",
    cap3Title: "Çift Taraflı El Yazısı İmza ve Vektörel A4 PDF",
    cap3Desc:
      "Hız duyarlı Bézier mürekkep çizimi, kaligrafik imza ve PNG firma kaşesi ekleyin; sayfa kırılımı korumalı, QR kodlu ve filigransız A4 çıktı alın.",
    disclaimerAria: "Hukuki bilgilendirme ve gizlilik şerhi",
    disclaimerLabel: "Şeffaf Bilgilendirme:",
    disclaimerBody:
      "Bu platformda sunulan şablonlar genel ticari örnek niteliğindedir; 5070 sayılı Kanun kapsamında güvenli/nitelikli elektronik imza veya hukuki danışmanlık yerine geçmez. İmza öncesi avukat incelemesi önerilir.",
    privacyNoteLabel: "Yerel Gizlilik ve OpenRouter BYOK:",
    privacyNoteBody:
      "Varsayılan yerel modda 0 KB dış veri çıkışı vardır; yalnızca kullanıcı kendi API anahtarıyla isteğe bağlı OpenRouter AI özelliğini etkinleştirirse seçili taslak metin OpenRouter API'ye gönderilir.",
    developerLabel: "Geliştirici:",
    licenseShort: "MIT Lisansı",
    mtalLink: "BozkırEdu MTAL Kampüsü",
  },
  config: {
    sectionAria: "Sözleşme yapılandırıcı",
    tablistAria: "Sözleşme bölümleri",
    tabs: {
      taraflar: "Taraflar",
      kapsam: "Kapsam",
      ucret: "Ücret",
      koruma: "Koruma",
      maddeler: "Maddeler",
      imza: "İmza & Mühür",
    },
    profilesTitle: "Kayıtlı Firma / Kişi Profili (IndexedDB)",
    profilesDesc:
      "Kendi bilgilerinizi yalnızca bu cihaza kaydedin; yeni sözleşmelerde tek tıkla doldurun.",
    saveProfile: "Profilimi Kaydet",
    profileSaved: "Cihaza Kaydedildi",
    deleteProfileAria: (label) => `${label} profilini sil`,
    fullNameLabel: "Ad Soyad / Şirket Unvanı",
    clientFullNameLabel: "Ad Soyad / Kurum Unvanı",
    taxIdLabel: "TCKN / VKN",
    taxOfficeLabel: "Vergi Dairesi",
    addressLabel: "Tebligat Adresi",
    emailLabel: "E-posta",
    repLabel: "Yetkili Kişi",
    ibanLabel: "IBAN (Ödeme Hesabı)",
    docTitleLabel: "Belge Başlığı",
    refNoLabel: "Belge Referans No",
    contractDateLabel: "Sözleşme Tarihi",
    startDateLabel: "Başlangıç Tarihi",
    deliveryDateLabel: "Teslim / Bitiş Tarihi",
    projectNameLabel: "Proje / İş Adı",
    scopeSummaryLabel: "Konu ve İş Özeti",
    deliverablesHeading: "Teslimat Kalemleri",
    addDeliverable: "Kalem Ekle",
    newDeliverableDefault: "Yeni teslimat kalemi",
    deliverableItemAria: (n) => `Teslimat kalemi ${n}`,
    deleteDeliverableAria: (n) => `Teslimat kalemi ${n} sil`,
    totalAmountLabel: "Toplam Bedel",
    currencyLabel: "Para Birimi",
    currencyTry: "TRY (Türk Lirası)",
    currencyUsd: "USD (Amerikan Doları)",
    currencyEur: "EUR (Avro)",
    vatModeLabel: "KDV Durumu",
    vatExcl: "KDV Hariç",
    vatIncl: "KDV Dahil",
    vatExempt: "KDV Muaf / İstisna",
    amountInWordsHeading: "Otomatik Yazıyla Tutar",
    amountInWordsPrefix: "Yalnız",
    milestonesHeading: "Ön Ödeme ve Aşamalı (Milestone) Takvim",
    milestoneSummaryRatio: "Toplam Oran:",
    milestoneSummarySum: "Aşama Toplamı:",
    syncToTotal: "Toplama Eşitle",
    addMilestone: "Aşama Ekle",
    newMilestoneTitle: (n) => `Aşama ${n}`,
    newMilestoneDue: "İlgili teslimat onayı ile birlikte",
    noMilestonesEmpty:
      "Bu şablonda ödeme takvimi bulunmuyor. İsterseniz yukarıdan aşama ekleyebilirsiniz.",
    milestoneNameLabel: "Aşama Adı",
    milestonePercentLabel: "Oran (%)",
    milestoneAmountLabel: "Tutar",
    milestoneDueLabel: "Ödeme Koşulu / Vade",
    deleteMilestoneAria: (title) => `${title} aşamasını sil`,
    protectionsIntro:
      "Aşağıdaki hukuki koruma modüllerini açıp kapattığınızda sağdaki A4 sözleşmesinde maddeler FLIP animasyonuyla yerleşir ve tüm madde numaraları anında yeniden sayılır.",
    prot: {
      ipTitle: "Fikri Mülkiyet ve Kaynak Kod Devri",
      ipDesc:
        "5846 sayılı FSEK kapsamında kaynak kod ve tasarım haklarının devir zamanını belirler.",
      ipTimingLabel: "Hakların Devir Zamanı",
      ipFullPayment: "Tam Ödeme Sonrası Devir (Önerilen)",
      ipDelivery: "Fiili Teslim Anında Devir",
      revTitle: "Ücretsiz Revizyon Turu Sınırı",
      revDesc:
        "Sınırsız revizyon döngüsünü önler; aşan taleplerin ek ücretini netleştirir.",
      revRoundsLabel: "Ücretsiz Revizyon Turu",
      revRoundsUnit: "Tur",
      revExtraFeeLabel: "Ek Tur Ücreti",
      confTitle: "Gizlilik ve Ticari Sır Yükümlülüğü",
      confDesc:
        "Kaynak kod, müşteri verisi ve ticari bilgilerin paylaşımını süre sınırlı yasaklar.",
      confYearsLabel: "Sözleşme Sonrası Gizlilik Süresi",
      confYearsUnit: "Yıl",
      ncTitle: "Rekabet Yasağı ve Personel Ayartmama",
      ncDesc:
        "Proje ekibi ve münhasır müşterilerin sözleşme dışı yönlendirilmesini önler.",
      ncMonthsLabel: "Süre (Ay)",
      ncMonthsUnit: "Ay",
      lateTitle: "Gecikme Cezası ve Temerrüt",
      lateDesc:
        "Vadesi geçen ödeme veya geciken teslimat için üst sınırlı günlük binde oranı ekler.",
      lateRateLabel: "Günlük Gecikme Oranı (Binde ‰)",
      lateRatePrefix: "Binde",
      fmTitle: "Mücbir Sebep",
      fmDesc:
        "Afet, yaygın altyapı kesintisi ve kamu kararlarında yükümlülüklerin askıya alınması.",
      termTitle: "Cayma ve Fesih Bildirim Süresi",
      termDesc:
        "Yazılı fesih bildirim süresini ve tamamlanan aşamaların mahsubunu düzenler.",
      termDaysLabel: "Önceden Yazılı Bildirim Süresi",
      termDaysUnit: "Gün",
      jurTitle: "Uyuşmazlık ve Yetkili Mahkeme",
      jurDesc:
        "Türkiye Cumhuriyeti kanunları ve seçilen ilin mahkeme/icra dairelerini yetkilendirir.",
      jurCityLabel: "Yetkili Mahkeme İli (81 İl)",
    },
    customClausesHeading: "Özel Maddeler",
    customClausesDesc:
      "Eklediğiniz maddeler yürürlük maddesinden hemen önce otomatik numaralandırılır.",
    addCustomClause: "Özel Madde Ekle",
    defaultCustomTitle: "ÜÇÜNCÜ PARTİ LİSANS VE SUNUCU GİDERLERİ",
    defaultCustomBody:
      "Projenin çalışması için gereken alan adı, bulut sunucu, e-posta servisi ve üçüncü parti API abonelikleri doğrudan Hizmet Alan adına açılır ve Hizmet Alan tarafından karşılanır.",
    noCustomClausesTitle: "Henüz özel madde eklenmedi",
    noCustomClausesDesc:
      "Portföy izni, bulut maliyeti, donanım teslimi veya özel SLA koşulu eklemek için yukarıdaki düğmeyi ya da Madde Asistanını kullanın.",
    customClauseTag: (n) => `ÖZEL MADDE #${n}`,
    deleteBtn: "Sil",
    deleteCustomClauseAria: (title) => `${title} özel maddesini sil`,
    customClauseTitleAria: (n) => `Özel madde ${n} başlığı`,
    customClauseBodyAria: (n) => `Özel madde ${n} metni`,
    customClauseTitlePlaceholder: "Madde başlığı",
    customClauseBodyPlaceholder:
      "Her satır ayrı bir alt fıkra (X.1, X.2) olarak dizilir.",
    baselineHeading: "Sürüm Karşılaştırma Referansı (İlk Taslak)",
    baselineDesc:
      "Mevcut metni yeni karşılaştırma temeli olarak kaydedin; sonraki müşteri revizelerini Sürüm Farkı sekmesinde izleyin.",
    updateBaseline: "İlk Taslağı Güncelle",
    baselineUpdated: "Referans Güncellendi",
    sealHeading: "Web Crypto SHA-256 Bütünlük Özeti",
    sealDescBefore:
      "Sözleşme metni, taraflar, ödeme takvimi ve imzalar tarayıcınızın",
    sealDescAfter:
      "motoruyla deterministik olarak özetlenir ve A4 alt bilgisine QR kod ile işlenir.",
    sealedBadge: "MÜHÜRLENDİ",
    sealingBtn: "Mühür Hesaplanıyor...",
    resealBtn: "Belgeyi Yeniden Mühürle",
    sealBtn: "Belgeyi Mühürle (SHA-256)",
    downloadJson: ".bozkirsozlesme.json İndir",
    jsonDownloaded: "Paket İndirildi",
  },
  sig: {
    confirmedHint: "İmza A4 belgesine onaylanarak eklendi.",
    unconfirmedHint: "El yazısı çizin, kaligrafi oluşturun veya PNG kaşe ekleyin.",
    methodGroupAria: (party) => `${party} imza yöntemi`,
    drawTab: "El Yazısı",
    typeTab: "Kaligrafi",
    signerTitleLabel: "İmza Altı Unvan / Yetkili Bilgisi",
    signerTitlePlaceholder: "Örn: Yetkili İmza / Genel Müdür",
    canvasAria: (party) => `${party} el yazısı imza çizim alanı`,
    inkBadge: "Hız duyarlı Bézier mürekkep",
    clearBtn: "Temizle",
    confirmBtn: "İmzayı Onayla",
    confirmedBtn: "A4 Kutusuna Basıldı",
    typedNameLabel: "İmza Adı Soyadı",
    typedNamePlaceholder: "Ad Soyad yazın",
    previewAlt: (party) => `${party} kaligrafik imza önizlemesi`,
    uploadStamp: "PNG Firma Kaşesi Ekle",
    removeStamp: "Kaşeyi Kaldır",
    removeStampAria: "Firma kaşesini kaldır",
    uploadedStampAlt: "Yüklenen firma kaşesi",
    styleNames: [
      "Klasik Mürekkep",
      "Diplomatik Kaligrafi",
      "Modern Paraf",
      "Resmi İnce Serif",
    ],
  },
  a4: {
    previewAria: "Canlı A4 sözleşme önizlemesi",
    disclaimerShort:
      "Genel ticari örnek şablonudur; resmi avukatlık veya hukuk müşavirliği yerine geçmez.",
    clauseCountUnit: "Madde",
    pageCountUnit: "Sayfa",
    unsealedPlaceholder:
      "MÜHÜRLENMEDİ — İMZA & MÜHÜR SEKMESİNDEN SHA-256 ÖZETİ OLUŞTURUN",
    refLabel: "REF NO: ",
    dateLabel: "TARİH: ",
    statusLabel: "DURUM: ",
    statusSealed: "MÜHÜRLÜ",
    statusReview: "İNCELEMEDE",
    statusDraft: "TASLAK",
    partySummaryAria: "Taraf kimlik özeti",
    taxIdShort: "VKN/TCKN:",
    articlePrefix: "MADDE",
    tableStage: "Aşama",
    tableCondition: "Ödeme Koşulu",
    tableShare: "Oran",
    tableAmount: "Tutar",
    tableTotal: "TOPLAM",
    signaturesAria: "Taraf imza ve kaşe blokları",
    signaturePlaceholder: "İmza alanı",
    signatureImgAlt: (role) => `${role} imzası`,
    providerStampAlt: "Hizmet Veren kaşesi",
    clientStampAlt: "Hizmet Alan kaşesi",
    integrityHeading: "Belge Bütünlük Kodu (Web Crypto SHA-256)",
    verifiedBadge: "DOĞRULANDI",
    verifyUrlLabel: "Doğrulama:",
    pageLabel: (current, total) => `Sayfa ${current} / ${total}`,
    qrTitle: "Çevrimdışı doğrulanabilir belge QR kodu",
    qrAria: "Belge bütünlük QR kodu",
    printDisclaimer:
      "Bu belge taslak niteliğindedir; 5070 sayılı Kanun kapsamında güvenli/nitelikli elektronik imza veya hukuki danışmanlık yerine geçmez. İmza öncesi avukat incelemesi önerilir.",
  },
  verify: {
    badge: "Çevrimdışı Web Crypto SHA-256 Doğrulama Kapısı",
    heading: "Belge Bütünlüğünü Doğrula",
    subtitleBefore: "İmzalı",
    subtitleAfter:
      "paketini aşağıya bırakın. Tarayıcınız hiçbir sunucuya veri göndermeden SHA-256 özetini yeniden hesaplar; metinde sonradan tek bir virgül ya da rakam bile değiştirildiyse anında raporlar.",
    testOriginalBtn: "Mevcut Sözleşmeyi Doğrula (Orijinal Test)",
    testTamperBtn: "1 Karakter Değişiklik (Sahtecilik) Testi",
    dropTitle: ".bozkirsozlesme.json dosyasını sürükleyip bırakın",
    dropSubtitle:
      "Dosya yalnızca tarayıcınızın belleğinde işlenir, dışarıya aktarılmaz.",
    chooseFileBtn: "Bilgisayardan Dosya Seç",
    loadedPackageLabel: "Yüklü paket:",
    parseErrorTitle: "Dosya Okuma Hatası",
    parseErrorBody:
      "JSON dosyası okunamadı. Lütfen geçerli bir .bozkirsozlesme.json paketi seçin.",
    verdictValid: "KRİPTOGRAFİK OLARAK DOĞRULANDI",
    verdictTampered: "BÜTÜNLÜK BOZULDU — BELGE DEĞİŞTİRİLMİŞ",
    openInStudio: "Stüdyoda Aç",
    expectedHashLabel: "Mühürdeki SHA-256: ",
    computedHashLabel: "Hesaplanan SHA-256: ",
    metaTitleRef: "Belge Başlığı & Ref",
    metaParties: "Taraflar",
    metaSealSummary: "Mühür Özeti",
    metaDatePrefix: "Tarih:",
    metaClausesAndSigs: (count, pSigned, cSigned) =>
      `${count} Madde • İmzalar: ${pSigned ? "Yüklenici ✓" : "Yüklenici —"} / ${cSigned ? "Müşteri ✓" : "Müşteri —"}`,
    manualToggle: "JSON Paketini Manuel Yapıştır veya İncele",
    manualAria: "Mühürlü sözleşme JSON metni",
    verifyTextBtn: "Metni Doğrula",
  },
  diff: {
    badge: "Sözleşme Sürüm Farkı (Madde Diff) İnceleyicisi",
    heading: "İlk Taslak ↔ Güncel Taslak Karşılaştırması",
    subtitle:
      "Müşteri revizesi veya madde değişikliği sonrasında eklenen kelimeler yeşil, silinen kelimeler kırmızı vurgulanır.",
    setBaselineBtn: "Güncel Hali Yeni Referans Yap",
    baselineSetBtn: "Referans Güncellendi",
    backToStudio: "Stüdyoya Dön",
    changedClausesLabel: "değişen madde",
    addedWordsStats: (words, clauses) =>
      `+${words} eklenen kelime (${clauses} yeni madde)`,
    removedWordsStats: (words, clauses) =>
      `-${words} silinen kelime (${clauses} kaldırılan madde)`,
    allClausesBtn: (n) => `Tüm Maddeler (${n})`,
    changedOnlyBtn: (n) => `Yalnızca Değişenler (${n})`,
    identicalTitle: "İlk taslak ile güncel taslak birebir aynı",
    identicalDesc:
      "Stüdyo ekranında ücret, taraf adı, teslim süresi veya koruma maddelerini değiştirdiğinizde farklar burada kelime bazında listelenir.",
    statusUnchanged: "Değişmedi",
    statusModified: "Düzenlendi",
    statusAdded: "Yeni Madde",
    statusRemoved: "Kaldırıldı",
    articleTag: (oldN, newN) =>
      oldN && newN
        ? oldN === newN
          ? `MADDE ${newN}`
          : `MADDE ${oldN} → ${newN}`
        : newN
          ? `YENİ MADDE ${newN}`
          : `ESKİ MADDE ${oldN}`,
  },
  ai: {
    title: "İsteğe Bağlı OpenRouter BYOK Asistanı",
    subtitle:
      "Anahtar yalnızca tarayıcınızda (localStorage) saklanır. Anahtarsız da çalışır.",
    closeAria: "Madde asistanı çekmecesini kapat",
    taskPrompt: "Ne yapmak istiyorsunuz?",
    taskDraft: "Ek Madde Yaz",
    taskSummary: "Sade Özetle",
    taskRisk: "Eksik Kontrol",
    needLabelDraft: "Projeye özel madde konusu",
    needLabelSummary:
      "Özetlenecek karmaşık madde (boş bırakırsanız tüm sözleşme)",
    needLabelRisk: "Ek odak noktası (isteğe bağlı)",
    needPlaceholderDraft:
      "Örn: Üçüncü parti OpenAI / bulut faturalarının müşteriye ait olması ve teslim sonrası 30 gün hata garantisi...",
    needPlaceholderSummary:
      "Örn: Müşteriden gelen uzun tazminat paragrafını buraya yapıştırın...",
    keylessTitle: "Anahtarsız Kullanım (İstem Kopyala)",
    copyPromptBtn: "İstemi Kopyala",
    copiedPromptBtn: "Panoya Kopyalandı",
    keylessDesc:
      "API anahtarı girmeden hazır istemi kopyalayıp dilediğiniz sohbet aracında kullanabilirsiniz.",
    byokTitle: "OpenRouter Ücretsiz API (BYOK)",
    apiKeyLabel: "OpenRouter API Anahtarı (yalnızca bu tarayıcıda tutulur)",
    hideKeyAria: "Anahtarı gizle",
    showKeyAria: "Anahtarı göster",
    modelLabel: "Ücretsiz Model Seçimi",
    refreshModelsBtn: "Canlı Modelleri Yenile",
    runBtn: "OpenRouter ile Üret",
    runningBtn: "Ücretsiz Model Yanıtlıyor...",
    needKeyError:
      "Doğrudan çalıştırmak için OpenRouter API anahtarı girin veya anahtarsız istemi kopyalayın.",
    copyBlockedError: "Panoya kopyalama tarayıcı tarafından engellendi.",
    refreshError: "Ücretsiz modeller güncellenemedi. Çevrimdışı olabilirsiniz.",
    runError: "Model isteği tamamlanamadı.",
    outputTitle: "Model Yanıtı",
    insertClauseBtn: "Özel Madde Olarak Ekle",
    insertedClauseBtn: "Sözleşmeye Eklendi",
    defaultCustomTitle: "EK ÖZEL MADDE",
  },
};

const EN_STRINGS: UiStrings = {
  skipToContent: "Skip to main content",
  nav: {
    ariaMain: "Primary application views",
    brandBackAria: "Return to BozkırEdu × KonPLR Contract Studio home",
    templates: "Templates",
    studio: "Studio",
    diff: "Diff",
    verify: "Verify",
    selectTemplateAria: "Select contract template",
    selectTemplateTitle: "Switch active template",
    statusCycleTitle: "Cycle status (Draft → Under Review → Signed & Sealed)",
    statusDraft: "Draft",
    statusReview: "Under Review",
    statusSigned: "Signed & Sealed",
    fontGroupAria: "Document typeface selector",
    fontSerif: "Serif",
    fontSans: "Sans",
    undoAria: "Undo (Ctrl+Z)",
    redoAria: "Redo (Ctrl+Y)",
    aiAssistant: "Clause Assistant",
    aiAssistantTitle: "Optional free OpenRouter BYOK clause assistant",
    lowRamOnAria: "Animations-off / Low-RAM mode is on, click to disable",
    lowRamOffAria: "Enable Animations-off / Low-RAM mode",
    lowRamOnTitle: "Animations-off / Low-RAM Mode: On",
    lowRamOffTitle: "Animations-off / Low-RAM Mode: Off",
    toggleThemeAria: "Switch theme",
    toggleThemeTitle: "Switch theme (Light / OLED Dark / Warm Paper / Midnight)",
    downloadPdf: "Export A4 PDF",
    languageSwitchAria: "Switch language (Türkçe / English)",
  },
  mobile: {
    configurator: "Configurator",
    preview: "A4 Preview",
  },
  landing: {
    badgeOffline: "0 KB Outbound in Local Mode • Offline PWA",
    badgeCrypto: "Web Crypto SHA-256 Integrity Digest",
    badgeLicense: "MIT Open Source • Ad-Free & Watermark-Free",
    heroTitle: "BozkırEdu Contract & Official Record Studio",
    heroSubtitle:
      "A browser-native contract studio with dynamic clauses for developers, designers, freelancers, and teams. Add dual handwritten signatures, seal documents with SHA-256, and export crisp vector A4 PDFs.",
    ctaOpenStudio: "Open Studio",
    ctaVerify: "Verify Document (SHA-256)",
    ctaDiff: "Inspect Version Diff",
    templatesHeading: "6 Comprehensive Contract Templates",
    templatesSubtitle:
      "Pick a template and customize parties, payment schedules, and protection clauses directly on live A4 legal paper.",
    startWithTemplate: "Use Template",
    capabilitiesAria: "Core studio capabilities",
    cap1Title: "Web Crypto SHA-256 Seal & Verification Gate",
    cap1Desc:
      "Contract text, amounts, and signatures are hashed deterministically inside your browser. Even a single comma or digit changed later is flagged immediately.",
    cap2Title: "Clause-by-Clause Version Diff Inspector",
    cap2Desc:
      "When client revisions arrive, compare the Initial Draft against the Current Draft with inline green additions and red deletions per clause.",
    cap3Title: "Dual Handwritten Signatures & Vector A4 PDF",
    cap3Desc:
      "Draw velocity-sensitive Bézier ink signatures, generate vector calligraphy, or upload a transparent PNG company stamp with page-break-safe A4 output.",
    disclaimerAria: "Legal disclaimer and privacy notice",
    disclaimerLabel: "Transparent Notice:",
    disclaimerBody:
      "Templates provided in this studio are draft commercial examples; they do not constitute a qualified electronic signature under Law No. 5070 or formal legal advice. Legal counsel review before signing is recommended.",
    privacyNoteLabel: "Local Privacy & OpenRouter BYOK:",
    privacyNoteBody:
      "In default local mode there is 0 KB of outbound data; selected draft text is sent to the OpenRouter API only if the user enables the optional OpenRouter AI feature with their own API key.",
    developerLabel: "Developer:",
    licenseShort: "MIT License",
    mtalLink: "BozkırEdu MTAL Campus",
  },
  config: {
    sectionAria: "Contract configurator",
    tablistAria: "Contract sections",
    tabs: {
      taraflar: "Parties",
      kapsam: "Scope",
      ucret: "Fees",
      koruma: "Protection",
      maddeler: "Clauses",
      imza: "Sign & Seal",
    },
    profilesTitle: "Saved Company / Personal Profile (IndexedDB)",
    profilesDesc:
      "Store your details locally on this device and autofill new contracts with one click.",
    saveProfile: "Save Profile",
    profileSaved: "Saved to Device",
    deleteProfileAria: (label) => `Delete profile ${label}`,
    fullNameLabel: "Full Name / Company Name",
    clientFullNameLabel: "Full Name / Organization Name",
    taxIdLabel: "Tax ID / National ID",
    taxOfficeLabel: "Tax Office / Registry",
    addressLabel: "Notice Address",
    emailLabel: "Email",
    repLabel: "Authorized Representative",
    ibanLabel: "IBAN (Payment Account)",
    docTitleLabel: "Document Title",
    refNoLabel: "Document Reference No.",
    contractDateLabel: "Contract Date",
    startDateLabel: "Start Date",
    deliveryDateLabel: "Delivery / End Date",
    projectNameLabel: "Project / Engagement Name",
    scopeSummaryLabel: "Subject & Scope Summary",
    deliverablesHeading: "Deliverables",
    addDeliverable: "Add Item",
    newDeliverableDefault: "New deliverable item",
    deliverableItemAria: (n) => `Deliverable item ${n}`,
    deleteDeliverableAria: (n) => `Delete deliverable item ${n}`,
    totalAmountLabel: "Total Fee",
    currencyLabel: "Currency",
    currencyTry: "TRY (Turkish Lira)",
    currencyUsd: "USD (US Dollar)",
    currencyEur: "EUR (Euro)",
    vatModeLabel: "VAT Status",
    vatExcl: "Excluding VAT",
    vatIncl: "Including VAT",
    vatExempt: "VAT Exempt",
    amountInWordsHeading: "Automatic Amount in Words",
    amountInWordsPrefix: "Only",
    milestonesHeading: "Upfront Deposit & Milestone Schedule",
    milestoneSummaryRatio: "Total Share:",
    milestoneSummarySum: "Schedule Total:",
    syncToTotal: "Match Total",
    addMilestone: "Add Stage",
    newMilestoneTitle: (n) => `Milestone ${n}`,
    newMilestoneDue: "Upon approval of the corresponding deliverable",
    noMilestonesEmpty:
      "This template has no payment schedule by default. You can add stages above if needed.",
    milestoneNameLabel: "Stage Title",
    milestonePercentLabel: "Share (%)",
    milestoneAmountLabel: "Amount",
    milestoneDueLabel: "Payment Condition / Trigger",
    deleteMilestoneAria: (title) => `Delete stage ${title}`,
    protectionsIntro:
      "Toggling protection modules smoothly rearranges clauses on the live A4 paper using FLIP motion and renumbers all articles immediately.",
    prot: {
      ipTitle: "Intellectual Property & Source Code Transfer",
      ipDesc:
        "Defines when ownership of custom code, design files, and deliverables transfers to the client.",
      ipTimingLabel: "Transfer Timing",
      ipFullPayment: "Upon Full Payment (Recommended)",
      ipDelivery: "Upon Physical Delivery",
      revTitle: "Free Revision Rounds Cap",
      revDesc:
        "Prevents unlimited revision loops and sets a transparent fee for additional rounds.",
      revRoundsLabel: "Included Revision Rounds",
      revRoundsUnit: "Rounds",
      revExtraFeeLabel: "Extra Round Fee",
      confTitle: "Confidentiality & Trade Secrets",
      confDesc:
        "Restricts disclosure of source code, customer data, and commercial records for a fixed term.",
      confYearsLabel: "Post-Term Confidentiality Period",
      confYearsUnit: "Years",
      ncTitle: "Non-Compete & Non-Solicitation",
      ncDesc:
        "Prevents direct poaching of project staff or exclusive clients introduced under this contract.",
      ncMonthsLabel: "Duration (Months)",
      ncMonthsUnit: "Months",
      lateTitle: "Late Delivery & Payment Penalty",
      lateDesc:
        "Adds a capped daily per-mille penalty for unexcused delivery or payment delays.",
      lateRateLabel: "Daily Penalty Rate (Per-Mille ‰)",
      lateRatePrefix: "Per-mille",
      fmTitle: "Force Majeure",
      fmDesc:
        "Suspends obligations during disasters, widespread outages, or mandatory public orders.",
      termTitle: "Cancellation & Termination Notice",
      termDesc:
        "Sets written notice days and settlement terms for completed milestones.",
      termDaysLabel: "Prior Written Notice Period",
      termDaysUnit: "Days",
      jurTitle: "Dispute Resolution & Jurisdiction",
      jurDesc:
        "Specifies governing law and competent courts/enforcement offices by city.",
      jurCityLabel: "Competent Court City (81 Provinces)",
    },
    customClausesHeading: "Custom Clauses",
    customClausesDesc:
      "Custom clauses are automatically numbered right before the governing law and enforcement article.",
    addCustomClause: "Add Custom Clause",
    defaultCustomTitle: "THIRD-PARTY LICENSES AND HOSTING EXPENSES",
    defaultCustomBody:
      "Domain names, cloud servers, transactional email services, and third-party API subscriptions required to operate the project are registered directly in the Client's name and paid by the Client.",
    noCustomClausesTitle: "No custom clauses yet",
    noCustomClausesDesc:
      "Use the button above or the Clause Assistant to add portfolio rights, cloud billing rules, hardware handoff terms, or custom SLAs.",
    customClauseTag: (n) => `CUSTOM CLAUSE #${n}`,
    deleteBtn: "Delete",
    deleteCustomClauseAria: (title) => `Delete custom clause ${title}`,
    customClauseTitleAria: (n) => `Custom clause ${n} title`,
    customClauseBodyAria: (n) => `Custom clause ${n} paragraphs`,
    customClauseTitlePlaceholder: "Clause title",
    customClauseBodyPlaceholder:
      "Each line becomes a separate numbered sub-clause (X.1, X.2).",
    baselineHeading: "Version Comparison Baseline (Initial Draft)",
    baselineDesc:
      "Save the current draft as the new baseline so future client edits appear clearly in the Diff tab.",
    updateBaseline: "Update Baseline",
    baselineUpdated: "Baseline Updated",
    sealHeading: "Web Crypto SHA-256 Document Integrity Seal",
    sealDescBefore:
      "Contract text, parties, payment table, and signatures are hashed deterministically using your browser's",
    sealDescAfter:
      "engine and embedded into the A4 footer alongside a vector QR code.",
    sealedBadge: "SEALED",
    sealingBtn: "Computing Seal...",
    resealBtn: "Re-Seal Document",
    sealBtn: "Seal Document (SHA-256)",
    downloadJson: "Download .bozkirsozlesme.json",
    jsonDownloaded: "Package Downloaded",
  },
  sig: {
    confirmedHint: "Signature confirmed and stamped onto the A4 sheet.",
    unconfirmedHint:
      "Draw with mouse/stylus, generate calligraphy, or upload a PNG stamp.",
    methodGroupAria: (party) => `${party} signature method`,
    drawTab: "Handwritten",
    typeTab: "Calligraphy",
    signerTitleLabel: "Signer Role / Title",
    signerTitlePlaceholder: "e.g. Authorized Signatory / Managing Director",
    canvasAria: (party) => `${party} handwritten signature pad`,
    inkBadge: "Velocity-sensitive Bézier ink",
    clearBtn: "Clear",
    confirmBtn: "Confirm Signature",
    confirmedBtn: "Stamped on A4",
    typedNameLabel: "Full Name",
    typedNamePlaceholder: "Type full name",
    previewAlt: (party) => `${party} calligraphic signature preview`,
    uploadStamp: "Upload PNG Stamp",
    removeStamp: "Remove Stamp",
    removeStampAria: "Remove company stamp",
    uploadedStampAlt: "Uploaded company stamp",
    styleNames: [
      "Classic Ink",
      "Diplomatic Script",
      "Modern Initial",
      "Formal Fine Serif",
    ],
  },
  a4: {
    previewAria: "Live A4 contract preview",
    disclaimerShort:
      "General commercial template; does not constitute formal legal counsel.",
    clauseCountUnit: "Articles",
    pageCountUnit: "Pages",
    unsealedPlaceholder:
      "UNSEALED — GENERATE SHA-256 DIGEST IN THE SIGN & SEAL TAB",
    refLabel: "REF NO: ",
    dateLabel: "DATE: ",
    statusLabel: "STATUS: ",
    statusSealed: "SEALED",
    statusReview: "IN REVIEW",
    statusDraft: "DRAFT",
    partySummaryAria: "Party identification summary",
    taxIdShort: "Tax/ID:",
    articlePrefix: "ARTICLE",
    tableStage: "Stage",
    tableCondition: "Payment Trigger",
    tableShare: "Share",
    tableAmount: "Amount",
    tableTotal: "TOTAL",
    signaturesAria: "Party signature and stamp blocks",
    signaturePlaceholder: "Signature box",
    signatureImgAlt: (role) => `${role} signature`,
    providerStampAlt: "Provider company stamp",
    clientStampAlt: "Client company stamp",
    integrityHeading: "Document Integrity Code (Web Crypto SHA-256)",
    verifiedBadge: "VERIFIED",
    verifyUrlLabel: "Verify:",
    pageLabel: (current, total) => `Page ${current} / ${total}`,
    qrTitle: "Offline verifiable document QR code",
    qrAria: "Document integrity QR code",
    printDisclaimer:
      "This document is a draft template; it does not constitute a qualified electronic signature under Law No. 5070 or formal legal advice. Legal counsel review before signing is recommended.",
  },
  verify: {
    badge: "Offline Web Crypto SHA-256 Verification Gate",
    heading: "Verify Document Integrity",
    subtitleBefore: "Drop a signed",
    subtitleAfter:
      "package below. Your browser recomputes the SHA-256 digest locally with zero server calls and flags even a single altered comma or digit.",
    testOriginalBtn: "Verify Current Contract (Original Test)",
    testTamperBtn: "1-Character Tamper Simulation",
    dropTitle: "Drag & drop a .bozkirsozlesme.json file here",
    dropSubtitle:
      "Files stay exclusively in browser memory and are never uploaded.",
    chooseFileBtn: "Choose File from Device",
    loadedPackageLabel: "Loaded package:",
    parseErrorTitle: "File Read Error",
    parseErrorBody:
      "Unable to parse JSON. Please select a valid .bozkirsozlesme.json package.",
    verdictValid: "CRYPTOGRAPHICALLY VERIFIED",
    verdictTampered: "INTEGRITY COMPROMISED — DOCUMENT MODIFIED",
    openInStudio: "Open in Studio",
    expectedHashLabel: "Sealed SHA-256:   ",
    computedHashLabel: "Computed SHA-256: ",
    metaTitleRef: "Document Title & Ref",
    metaParties: "Parties",
    metaSealSummary: "Seal Summary",
    metaDatePrefix: "Date:",
    metaClausesAndSigs: (count, pSigned, cSigned) =>
      `${count} Articles • Signatures: ${pSigned ? "Provider ✓" : "Provider —"} / ${cSigned ? "Client ✓" : "Client —"}`,
    manualToggle: "Paste or Inspect Raw JSON Package",
    manualAria: "Signed contract JSON content",
    verifyTextBtn: "Verify Text",
  },
  diff: {
    badge: "Contract Version Diff Inspector",
    heading: "Initial Draft ↔ Current Draft Comparison",
    subtitle:
      "Review added words in green and removed words in red clause by clause after client revisions.",
    setBaselineBtn: "Set Current as New Baseline",
    baselineSetBtn: "Baseline Updated",
    backToStudio: "Back to Studio",
    changedClausesLabel: "changed articles",
    addedWordsStats: (words, clauses) =>
      `+${words} added words (${clauses} new articles)`,
    removedWordsStats: (words, clauses) =>
      `-${words} removed words (${clauses} removed articles)`,
    allClausesBtn: (n) => `All Articles (${n})`,
    changedOnlyBtn: (n) => `Changed Only (${n})`,
    identicalTitle: "Initial draft and current draft are identical",
    identicalDesc:
      "Edit fees, party names, deadlines, or protection switches in the Studio to inspect word-level differences here.",
    statusUnchanged: "Unchanged",
    statusModified: "Modified",
    statusAdded: "New Article",
    statusRemoved: "Removed",
    articleTag: (oldN, newN) =>
      oldN && newN
        ? oldN === newN
          ? `ARTICLE ${newN}`
          : `ARTICLE ${oldN} → ${newN}`
        : newN
          ? `NEW ARTICLE ${newN}`
          : `REMOVED ARTICLE ${oldN}`,
  },
  ai: {
    title: "Optional OpenRouter BYOK Assistant",
    subtitle:
      "Your key stays in localStorage only. Works keyless via copyable prompts too.",
    closeAria: "Close clause assistant drawer",
    taskPrompt: "What would you like to do?",
    taskDraft: "Draft Clause",
    taskSummary: "Plain Summary",
    taskRisk: "Risk Check",
    needLabelDraft: "Custom clause topic",
    needLabelSummary:
      "Complex clause to simplify (leave blank for entire contract)",
    needLabelRisk: "Extra focus area (optional)",
    needPlaceholderDraft:
      "e.g. Client covers third-party OpenAI/cloud bills, plus a 30-day post-launch bug-fix warranty...",
    needPlaceholderSummary:
      "e.g. Paste a long indemnity paragraph from your client here...",
    keylessTitle: "Keyless Mode (Copy Prompt)",
    copyPromptBtn: "Copy Prompt",
    copiedPromptBtn: "Copied",
    keylessDesc:
      "Copy a structured prompt without entering an API key and paste it into any AI chat.",
    byokTitle: "OpenRouter Free API (BYOK)",
    apiKeyLabel: "OpenRouter API Key (stored locally in this browser only)",
    hideKeyAria: "Hide API key",
    showKeyAria: "Show API key",
    modelLabel: "Free Model",
    refreshModelsBtn: "Refresh Live Models",
    runBtn: "Generate via OpenRouter",
    runningBtn: "Generating...",
    needKeyError:
      "Enter an OpenRouter API key to run directly, or copy the keyless prompt above.",
    copyBlockedError: "Clipboard copy was blocked by the browser.",
    refreshError: "Could not refresh live free models. You may be offline.",
    runError: "Model request failed.",
    outputTitle: "Model Output",
    insertClauseBtn: "Add as Custom Clause",
    insertedClauseBtn: "Added to Contract",
    defaultCustomTitle: "ADDITIONAL CUSTOM CLAUSE",
  },
};

export function getUiStrings(locale: AppLocale): UiStrings {
  return locale === "en" ? EN_STRINGS : TR_STRINGS;
}

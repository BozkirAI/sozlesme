import type { AppLocale, ContractDocument, RenderedClause } from "../types/contract";

export const OPENROUTER_KEY_STORAGE = "bozkir-sozlesme-openrouter-key";
export const OPENROUTER_MODEL_STORAGE = "bozkir-sozlesme-openrouter-model";

export interface FreeModelOption {
  id: string;
  label: string;
  note: string;
}

export const DEFAULT_FREE_MODELS: readonly FreeModelOption[] = [
  {
    id: "openrouter/free",
    label: "OpenRouter Free (Otomatik Yönlendirici)",
    note: "Varsayılan ücretsiz yönlendirici",
  },
  {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    label: "NVIDIA Nemotron 3 Ultra 550B (Free)",
    note: "Derin hukuki metin ve mantık sentezi",
  },
  {
    id: "google/gemma-4-31b-it:free",
    label: "Google Gemma 4 31B IT (Free)",
    note: "Güçlü Türkçe dil ve yapılandırma",
  },
  {
    id: "google/gemma-4-26b-a4b-it:free",
    label: "Google Gemma 4 26B A4B (Free)",
    note: "Hızlı MoE taslak üretimi",
  },
  {
    id: "nvidia/nemotron-3.5-lightning:free",
    label: "NVIDIA Nemotron 3.5 Lightning (Free)",
    note: "Düşük gecikmeli özetleme",
  },
];

export function readOpenRouterKey(): string {
  try {
    return localStorage.getItem(OPENROUTER_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

export function writeOpenRouterKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (!trimmed) {
      localStorage.removeItem(OPENROUTER_KEY_STORAGE);
    } else {
      localStorage.setItem(OPENROUTER_KEY_STORAGE, trimmed);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function readOpenRouterModel(): string {
  try {
    return (
      localStorage.getItem(OPENROUTER_MODEL_STORAGE) ||
      DEFAULT_FREE_MODELS[0]!.id
    );
  } catch {
    return DEFAULT_FREE_MODELS[0]!.id;
  }
}

export function writeOpenRouterModel(modelId: string): void {
  try {
    localStorage.setItem(OPENROUTER_MODEL_STORAGE, modelId);
  } catch {
    // ignore
  }
}

export async function fetchLiveFreeModels(): Promise<FreeModelOption[]> {
  const res = await fetch("https://openrouter.ai/api/v1/models", {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`OpenRouter model listesi alınamadı (HTTP ${res.status}).`);
  }
  const json = (await res.json()) as {
    data?: Array<{
      id?: string;
      name?: string;
      pricing?: { prompt?: string; completion?: string };
    }>;
  };
  const live = (json.data ?? [])
    .filter((m) => {
      if (!m.id) return false;
      if (m.id.endsWith(":free") || m.id === "openrouter/free") return true;
      const p = Number(m.pricing?.prompt ?? "1");
      const c = Number(m.pricing?.completion ?? "1");
      return p === 0 && c === 0;
    })
    .slice(0, 40)
    .map((m) => ({
      id: m.id!,
      label: m.name || m.id!,
      note: "Canlı ücretsiz model",
    }));

  const merged = new Map<string, FreeModelOption>();
  for (const preset of DEFAULT_FREE_MODELS) merged.set(preset.id, preset);
  for (const item of live) {
    if (!merged.has(item.id)) merged.set(item.id, item);
  }
  return Array.from(merged.values());
}

export type AssistantTask = "draft-clause" | "plain-summary" | "risk-check";

export function buildKeylessPrompt(
  task: AssistantTask,
  doc: ContractDocument,
  clauses: RenderedClause[],
  userNeed: string,
  locale: AppLocale = "tr"
): string {
  const isEn = locale === "en";
  const prefix = isEn ? "ARTICLE" : "MADDE";
  const clauseOverview = clauses
    .map((c) => `${prefix} ${c.number} - ${c.title}:\n${c.paragraphs.join("\n")}`)
    .join("\n\n");

  if (isEn) {
    if (task === "draft-clause") {
      return [
        "Draft a tailored additional contract article in clear, balanced commercial English for the agreement below.",
        "Format: Put the article title in UPPERCASE on the first line, followed by 2-3 concise numbered-ready paragraphs. Treat this as a sample commercial draft, not formal legal counsel.",
        "",
        `Contract Title: ${doc.title}`,
        `Project / Engagement: ${doc.projectName}`,
        `Parties: ${doc.provider.fullName} <-> ${doc.client.fullName}`,
        `Requested Clause Topic: ${userNeed.trim() || "Third-party API billing responsibility, 30-day post-launch warranty scope, and portfolio showcase permission"}`,
      ].join("\n");
    }

    if (task === "plain-summary") {
      return [
        "Summarize the contract text below in plain English that a developer, designer, or founder can grasp in 30 seconds.",
        "List core obligations, deadlines, and potential risks in short bullet points.",
        "",
        userNeed.trim()
          ? `Clause to Summarize:\n${userNeed.trim()}`
          : `Contract Articles:\n${clauseOverview}`,
      ].join("\n");
    }

    return [
      "Review the contract draft below and highlight potentially missing deliverables, payment protections, revision caps, termination rules, or IP transfer gaps as practical checklist notes (as a pre-review aid, not legal advice).",
      "",
      `Contract: ${doc.title}`,
      `Project: ${doc.projectName}`,
      "",
      clauseOverview,
    ].join("\n");
  }

  if (task === "draft-clause") {
    return [
      "Aşağıdaki Türk ticari sözleşme taslağı için projeye özel yeni bir ek madde taslağı yaz.",
      "Kurallar: Resmi, sade ve dengeli Türkçe kullan; madde başlığını ilk satıra büyük harfle yaz; ardından 2-3 kısa fıkra halinde düzenle; kesin hukuki mütalaa yerine örnek ticari taslak olduğunu gözet.",
      "",
      `Sözleşme Başlığı: ${doc.title}`,
      `Proje / İş: ${doc.projectName}`,
      `Taraflar: ${doc.provider.fullName} <-> ${doc.client.fullName}`,
      `İstenen Ek Madde Konusu: ${userNeed.trim() || "Üçüncü parti API maliyeti, teslim sonrası garanti sınırı ve portföyde yayınlama izni"}`,
    ].join("\n");
  }

  if (task === "plain-summary") {
    return [
      "Aşağıdaki sözleşme maddesini hukukçu olmayan bir yazılımcı, tasarımcı veya işletme sahibinin 30 saniyede anlayacağı sade Türkçe ile özetle.",
      "Kritik yükümlülükleri, süreleri ve olası riskleri kısa maddelerle sırala.",
      "",
      userNeed.trim()
        ? `Özetlenecek Metin:\n${userNeed.trim()}`
        : `Sözleşme Maddeleri:\n${clauseOverview}`,
    ].join("\n");
  }

  return [
    "Aşağıdaki sözleşme taslağını incele; eksik kalabilecek teslimat, ödeme, revizyon, fesih veya fikri mülkiyet noktalarını kısa ve uygulanabilir önerilerle listele (resmi avukat tavsiyesi yerine ön kontrol notu olarak).",
    "",
    `Sözleşme: ${doc.title}`,
    `Proje: ${doc.projectName}`,
    "",
    clauseOverview,
  ].join("\n");
}

export async function runOpenRouterCompletion(params: {
  apiKey: string;
  model: string;
  prompt: string;
  locale?: AppLocale;
}): Promise<string> {
  const isEn = params.locale === "en";
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
      "HTTP-Referer": "https://sozlesme.bozkiredu.org",
      "X-Title": "BozkırEdu Sözleşme Stüdyosu",
    },
    body: JSON.stringify({
      model: params.model,
      temperature: 0.35,
      messages: [
        {
          role: "system",
          content: isEn
            ? "You are a helpful contract drafting assistant inside BozkırEdu × KonPLR Contract Studio. Reply in clear, balanced, plain English and recommend consulting a qualified lawyer where appropriate."
            : "Sen BozkırEdu Sözleşme Stüdyosu içinde çalışan yardımcı bir Türkçe sözleşme taslak asistanısın. Yanıtların sade, dengeli, açık Türkçe olmalı; gerektiğinde bir avukat incelemesi öner.",
        },
        { role: "user", content: params.prompt },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      isEn
        ? `OpenRouter request failed (HTTP ${res.status}). ${body.slice(0, 140)}`
        : `OpenRouter isteği başarısız oldu (HTTP ${res.status}). ${body.slice(0, 140)}`
    );
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error(
      isEn
        ? "Model returned an empty response. Pick another free model and try again."
        : "Model boş yanıt döndürdü. Farklı bir ücretsiz model seçip tekrar deneyin."
    );
  }
  return content;
}

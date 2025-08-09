import dataset from "@/data/nco-dataset.json";
import { toast } from "sonner";

export type DemandLevel = "High" | "Medium" | "Low";
export interface NCOItem {
  nco_code: string;
  job_title: string;
  skills: string[];
  career_path: string[];
  demand_level: DemandLevel;
}

export interface MatchResult extends NCOItem {
  score: number;
  input: string;
  translated?: string;
}

const KEYS_STORAGE = "careervision_api_keys_v1";
const DATASET_EMBED_KEY = "careervision_dataset_embeds_v1";

type Keys = { openaiKey?: string; googleKey?: string };

export function getApiKeys(): Keys {
  try {
    return JSON.parse(localStorage.getItem(KEYS_STORAGE) || "{}") as Keys;
  } catch {
    return {};
  }
}

export function setApiKeys(keys: Keys) {
  localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys));
}

function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8);
}

async function embedOpenAI(texts: string[], openaiKey: string): Promise<number[][]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openaiKey}`,
    },
    body: JSON.stringify({
      model: "text-embedding-3-small",
      input: texts,
    }),
  });
  if (!res.ok) throw new Error("OpenAI Embeddings failed");
  const json = await res.json();
  return json.data.map((d: any) => d.embedding as number[]);
}

function simpleKeywordScore(input: string, item: NCOItem): number {
  const text = (item.job_title + " " + item.skills.join(" ")).toLowerCase();
  const words = input.toLowerCase().split(/[^a-zA-Z0-9]+/g).filter(Boolean);
  let score = 0;
  for (const w of words) if (text.includes(w)) score += 1;
  return score / (words.length + 1);
}

export async function translateToEnglish(text: string, googleKey?: string): Promise<string> {
  if (!text) return "";
  if (!googleKey) return text; // fallback: assume already English
  try {
    const res = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${googleKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: text, target: "en", format: "text" }),
      }
    );
    if (!res.ok) throw new Error("Translate API error");
    const json = await res.json();
    return json.data.translations[0].translatedText as string;
  } catch (e) {
    console.warn(e);
    toast.warning("Translate failed. Using original text.");
    return text;
  }
}

export async function transcribeAndTranslate(blob: Blob, googleKey?: string): Promise<string> {
  if (googleKey) {
    try {
      const bytes = await blob.arrayBuffer();
      const b64 = btoa(String.fromCharCode(...new Uint8Array(bytes)));
      const res = await fetch(
        `https://speech.googleapis.com/v1/speech:recognize?key=${googleKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            config: {
              encoding: "WEBM_OPUS",
              enableAutomaticPunctuation: true,
              languageCode: "en-US",
              alternativeLanguageCodes: [
                "hi-IN",
                "es-ES",
                "fr-FR",
                "de-DE",
                "ta-IN",
                "te-IN",
                "mr-IN",
                "bn-IN",
                "pa-IN",
                "ur-PK",
              ],
            },
            audio: { content: b64 },
          }),
        }
      );
      if (!res.ok) throw new Error("STT failed");
      const json = await res.json();
      const transcript = (json.results?.[0]?.alternatives?.[0]?.transcript || "").trim();
      return translateToEnglish(transcript, googleKey);
    } catch (e) {
      console.warn(e);
      toast.error("Speech-to-Text failed. Try again or type.");
    }
  }

  // Fallback: Web Speech API (best-effort, not supported everywhere)
  return new Promise<string>((resolve) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      resolve("");
      return;
    }
    const recog = new SR();
    recog.lang = "en-US";
    recog.interimResults = false;
    recog.maxAlternatives = 1;
    recog.onresult = (e: any) => resolve(e.results[0][0].transcript as string);
    recog.onerror = () => resolve("");
    try {
      recog.start();
    } catch {
      resolve("");
    }
  });
}

export async function matchNCO(rawInput: string): Promise<MatchResult | null> {
  const input = rawInput.trim();
  if (!input) return null;

  const keys = getApiKeys();
  const translated = await translateToEnglish(input, keys.googleKey);

  // Try embeddings first if key is present
  let best: { item: NCOItem; score: number } | null = null;
  if (keys.openaiKey) {
    try {
      const ds: NCOItem[] = dataset as unknown as NCOItem[];
      const cache = JSON.parse(localStorage.getItem(DATASET_EMBED_KEY) || "null");
      let dsEmbeds: number[][] | null = null;

      if (cache?.model === "text-embedding-3-small" && Array.isArray(cache.vectors) && cache.vectors.length === ds.length) {
        dsEmbeds = cache.vectors as number[][];
      } else {
        const texts = ds.map((d) => `${d.job_title}. Skills: ${d.skills.join(", ")}.`);
        dsEmbeds = await embedOpenAI(texts, keys.openaiKey);
        localStorage.setItem(
          DATASET_EMBED_KEY,
          JSON.stringify({ model: "text-embedding-3-small", vectors: dsEmbeds })
        );
      }

      const [qEmbed] = await embedOpenAI([translated], keys.openaiKey);
      let maxScore = -Infinity;
      let maxIdx = 0;
      dsEmbeds.forEach((vec, i) => {
        const s = cosineSimilarity(qEmbed, vec);
        if (s > maxScore) {
          maxScore = s;
          maxIdx = i;
        }
      });
      const item = ds[maxIdx];
      best = { item, score: maxScore };
    } catch (e) {
      console.warn(e);
      toast.warning("Embeddings unavailable. Using keyword match.");
    }
  }

  // Fallback: keyword scoring
  if (!best) {
    const ds: NCOItem[] = dataset as unknown as NCOItem[];
    let max = -Infinity;
    let bestItem = ds[0];
    ds.forEach((it) => {
      const s = simpleKeywordScore(translated, it);
      if (s > max) {
        max = s;
        bestItem = it;
      }
    });
    best = { item: bestItem, score: max };
  }

  return best
    ? ({ ...best.item, score: best.score, input, translated } as MatchResult)
    : null;
}

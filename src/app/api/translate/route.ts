import { GoogleGenAI } from "@google/genai";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

// Jangan menambahkan deklarasi `runtime` di route ini karena proyek
// menggunakan Next.js cacheComponents.

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const MAX_TEXTS = 40;
const MAX_TEXT_LENGTH = 5000;
const MAX_TOTAL_LENGTH = 20000;

type TranslationRow = {
  source_hash: string;
  source_language: string;
  target_language: string;
  source_text: string;
  translated_text: string;
  model: string;
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;

  return createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function translateBatch(texts: string[]) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum dikonfigurasi.");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Translate each Indonesian string below into natural, accurate English. Preserve meaning, names, product terminology, factual details, and formatting. Return ONLY a valid JSON array of strings in the same order. Do not add markdown fences or explanations.\n\n${JSON.stringify(texts)}`,
          },
        ],
      },
    ],
    config: { temperature: 0.2, responseMimeType: "application/json" },
  });

  const raw = response.text?.trim();
  if (!raw) throw new Error("Gemini tidak menghasilkan terjemahan.");

  const parsed: unknown = JSON.parse(raw);
  if (
    !Array.isArray(parsed) ||
    parsed.length !== texts.length ||
    !parsed.every((value) => typeof value === "string" && value.trim().length > 0)
  ) {
    throw new Error("Format respons terjemahan Gemini tidak valid.");
  }

  return parsed as string[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const singleText = typeof body.text === "string" ? body.text : null;
    const input = singleText !== null ? [singleText] : body.texts;

    if (
      !Array.isArray(input) ||
      input.length === 0 ||
      input.length > MAX_TEXTS ||
      !input.every(
        (value) =>
          typeof value === "string" &&
          value.trim().length > 0 &&
          value.length <= MAX_TEXT_LENGTH,
      )
    ) {
      return NextResponse.json(
        { error: `Kirim 1-${MAX_TEXTS} teks, masing-masing maksimal ${MAX_TEXT_LENGTH} karakter.` },
        { status: 400 },
      );
    }

    const texts = [...new Set(input as string[])];
    const totalLength = texts.reduce((sum, value) => sum + value.length, 0);
    if (totalLength > MAX_TOTAL_LENGTH) {
      return NextResponse.json(
        { error: `Total teks maksimal ${MAX_TOTAL_LENGTH} karakter per permintaan.` },
        { status: 400 },
      );
    }

    // Hash menyertakan pasangan bahasa agar cache aman untuk dikembangkan
    // ke bahasa lain di masa mendatang.
    const hashes = await Promise.all(
      texts.map((text) => sha256(`id\u0000en\u0000${text}`)),
    );
    const hashByText = new Map(texts.map((text, index) => [text, hashes[index]]));
    const translations: Record<string, string> = {};
    const cachedHashes = new Set<string>();

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data, error } = await supabase
        .from("translation_cache")
        .select("source_hash, translated_text")
        .eq("source_language", "id")
        .eq("target_language", "en")
        .in("source_hash", hashes);

      if (error) {
        console.error("Translation cache read failed:", error.message);
      } else {
        const translatedByHash = new Map(
          (data ?? []).map((row) => [row.source_hash as string, row.translated_text as string]),
        );
        for (const text of texts) {
          const hash = hashByText.get(text)!;
          const cached = translatedByHash.get(hash);
          if (cached) {
            translations[text] = cached;
            cachedHashes.add(hash);
          }
        }
      }
    }

    const missingTexts = texts.filter((text) => !translations[text]);
    let warning: string | undefined;
    let generatedCount = 0;

    if (missingTexts.length > 0) {
      try {
        const generated = await translateBatch(missingTexts);
        generatedCount = generated.length;
        const rows: TranslationRow[] = missingTexts.map((sourceText, index) => ({
          source_hash: hashByText.get(sourceText)!,
          source_language: "id",
          target_language: "en",
          source_text: sourceText,
          translated_text: generated[index],
          model: MODEL,
        }));

        for (const row of rows) {
          translations[row.source_text] = row.translated_text;
        }

        if (supabase) {
          const { error } = await supabase
            .from("translation_cache")
            .upsert(rows, {
              onConflict: "source_hash,source_language,target_language",
              ignoreDuplicates: false,
            });
          if (error) {
            console.error("Translation cache write failed:", error.message);
            warning = "Terjemahan berhasil dibuat, tetapi belum berhasil disimpan ke cache Supabase.";
          }
        } else {
          warning = "Cache Supabase belum aktif. Tambahkan SUPABASE_SERVICE_ROLE_KEY di environment server.";
        }
      } catch (error) {
        const status = (error as { status?: number; code?: number }).status ??
          (error as { code?: number }).code;
        if (status === 429) {
          warning = "Kuota Gemini sedang habis. Terjemahan yang sudah tersimpan tetap digunakan; teks baru ditampilkan dalam bahasa Indonesia.";
        } else if (status === 503) {
          warning = "Gemini sedang sibuk. Terjemahan yang sudah tersimpan tetap digunakan.";
        } else {
          console.error("Gemini translation failed:", error);
          warning = "Sebagian teks belum dapat diterjemahkan. Terjemahan yang tersimpan tetap digunakan.";
        }
      }
    }

    return NextResponse.json({
      success: true,
      translations,
      ...(singleText !== null && translations[singleText]
        ? { translatedText: translations[singleText] }
        : {}),
      ...(warning ? { warning } : {}),
      cacheHits: cachedHashes.size,
      generatedCount,
    });
  } catch (error) {
    console.error("Translation API error:", error);
    return NextResponse.json(
      { error: "Permintaan terjemahan tidak dapat diproses." },
      { status: 500 },
    );
  }
}

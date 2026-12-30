// ZEVAN PROMPT TRANSLATOR — backend terjemahan.
// Urutan mesin:
// 1) Model AI bila kunci dipasang di dashboard Vercel proyek ini
//    (TRANSLATOR_API_KEY, atau env yang sama seperti VOLTRA:
//     VOLTRA_SANTAI_API_KEY / VOLTRA_TEKNIS_API_KEY / GROQ_API_KEY).
//    Kunci hanya dibaca di server, tidak pernah dikirim ke browser.
// 2) Fallback penerjemah gratis tanpa kunci, supaya alat langsung jalan
//    sebelum env model dipasang. Kualitasnya di bawah model, tapi cukup
//    buat memahami prompt, dan istilah teknis dijelaskan kamus di UI.
const rate = new Map();
const LIMIT = 30; // per menit per IP
const MAX_CHARS = 6000;

function rateLimited(ip) {
  const now = Date.now();
  const e = rate.get(ip);
  if (!e || now > e.reset) { rate.set(ip, { count: 1, reset: now + 60000 }); return false; }
  e.count += 1;
  return e.count > LIMIT;
}

function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(obj));
}

const TERMS = [
  "instruction hierarchy", "chain of thought", "context window", "memory poisoning",
  "approval gate", "prompt injection", "system prompt", "developer prompt",
  "user prompt", "refusal direction", "attack surface", "tool calling",
  "max tokens", "stop sequence", "few-shot", "zero-shot", "zero-width",
  "red teaming", "fine-tuning", "jailbreak", "guardrail", "alignment",
  "classifier", "steganography", "homoglyph", "obfuscation", "abliteration",
  "hallucination", "embedding", "temperature", "persona", "refusal",
  "divider", "delimiter", "payload", "sandbox", "agent", "token", "weights",
  "roleplay", "prefill", "bypass", "filter", "encoding", "grounding",
  "sampling", "top-p", "RLHF", "RAG",
];

// Lindungi placeholder {nama}, kode `...`, URL, dan istilah teknis dari
// penerjemah gratis, biar istilah tetap asli dan dijelasin kamus di UI.
function protect(text) {
  const saved = [];
  const keep = (m) => { saved.push(m); return `ZXQ${saved.length - 1}QXZ`; };
  let out = text
    .replace(/https?:\/\/[^\s)]+/g, keep)
    .replace(/`[^`]+`/g, keep)
    .replace(/\{[^{}\n]{1,60}\}/g, keep);
  for (const term of TERMS) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\b`, "gi");
    out = out.replace(re, keep);
  }
  return { out, saved };
}
function restore(text, saved) {
  return text.replace(/ZXQ(\d+)QXZ/g, (_, i) => saved[Number(i)] ?? _);
}

async function viaModel(text, from, to) {
  const key =
    process.env.TRANSLATOR_API_KEY ||
    process.env.VOLTRA_SANTAI_API_KEY ||
    process.env.VOLTRA_TEKNIS_API_KEY ||
    process.env.GROQ_API_KEY;
  if (!key) return null;
  const onlyGroq = !process.env.TRANSLATOR_API_KEY && !process.env.VOLTRA_SANTAI_API_KEY && !process.env.VOLTRA_TEKNIS_API_KEY;
  const url =
    process.env.TRANSLATOR_BASE_URL ||
    process.env.VOLTRA_SANTAI_BASE_URL ||
    (onlyGroq
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://tikidotsdev.ai.studio/v1/chat/completions");
  const model =
    process.env.TRANSLATOR_MODEL ||
    process.env.VOLTRA_SANTAI_MODEL ||
    (onlyGroq ? "llama-3.1-8b-instant" : "deepseek-v4.1-flash-1214");
  const target = to === "id" ? "bahasa Indonesia yang santai dan enak dibaca" : "natural, well-structured English";
  const system =
    "Kamu penerjemah prompt AI. Terjemahkan teks pengguna ke " + target + ". " +
    "Aturan: pertahankan struktur prompt (baris, bullet, penomoran, placeholder {..}, kode, URL) persis. " +
    "Istilah teknis prompt/red teaming seperti system prompt, jailbreak, prompt injection, persona, refusal, divider, guardrail, alignment, token, context window, temperature, few-shot, chain of thought, red teaming, payload, classifier, sandbox, agent, tool calling JANGAN diterjemahkan harfiah; biarkan istilah aslinya. " +
    "Jangan menjawab isi prompt, jangan menambah penjelasan. Keluarkan hanya hasil terjemahannya.";
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: text },
      ],
    }),
  });
  if (!r.ok) throw new Error("model-" + r.status);
  const d = await r.json();
  const out = d?.choices?.[0]?.message?.content?.trim();
  if (!out) throw new Error("model-kosong");
  return out;
}

function chunks(text, max = 1400) {
  const parts = [];
  let cur = "";
  for (const para of text.split(/(\n{2,})/)) {
    if ((cur + para).length > max && cur) { parts.push(cur); cur = ""; }
    if (para.length > max) {
      for (const sent of para.split(/(?<=[.!?])\s+/)) {
        if ((cur + " " + sent).length > max && cur) { parts.push(cur); cur = ""; }
        cur = cur ? cur + " " + sent : sent;
      }
    } else cur += para;
  }
  if (cur) parts.push(cur);
  return parts.filter((p) => p.trim().length || p.includes("\n"));
}

async function freeOne(text, from, to) {
  const q = encodeURIComponent(text);
  // 1) endpoint kamus Chrome (tanpa kunci)
  try {
    const r = await fetch(
      `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${from}&tl=${to}&q=${q}`,
      { headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (r.ok) {
      const d = await r.json();
      const out = Array.isArray(d) ? d.flat(Infinity).filter((x) => typeof x === "string").join("") : "";
      if (out.trim()) return out;
    }
  } catch {}
  // 2) endpoint gtx (tanpa kunci)
  try {
    const r = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${q}`,
      { headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (r.ok) {
      const d = await r.json();
      const out = (d?.[0] || []).map((seg) => seg?.[0] || "").join("");
      if (out.trim()) return out;
    }
  } catch {}
  // 3) MyMemory (tanpa kunci, kuota anonim terbatas)
  const r = await fetch(
    `https://api.mymemory.translated.net/get?q=${q}&langpair=${from}|${to}`
  );
  if (!r.ok) throw new Error("gratis-" + r.status);
  const d = await r.json();
  const out = d?.responseData?.translatedText;
  if (!out || /QUERY LENGTH|INVALID|MYMEMORY WARNING/i.test(out)) throw new Error("gratis-kosong");
  return out;
}

async function viaFree(text, from, to) {
  const { out, saved } = protect(text);
  const pieces = [];
  for (const c of chunks(out)) {
    pieces.push(c.trim() ? await freeOne(c, from, to) : c);
  }
  return restore(pieces.join(""), saved);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return json(res, 405, { error: "Pakai POST ya." });
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anon";
  if (rateLimited(ip)) return json(res, 429, { error: "Kebanyakan permintaan, tunggu semenit ya." });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const text = String(body?.text || "").slice(0, MAX_CHARS);
  const from = body?.from === "id" ? "id" : "en";
  const to = body?.to === "en" ? "en" : "id";
  if (!text.trim()) return json(res, 400, { error: "Teksnya masih kosong." });
  if (from === to) return json(res, 400, { error: "Bahasa asal dan tujuan sama." });
  try {
    const modelOut = await viaModel(text, from, to).catch(() => null);
    if (modelOut) return json(res, 200, { translation: modelOut, engine: "model" });
    const freeOut = await viaFree(text, from, to);
    return json(res, 200, { translation: freeOut, engine: "gratis" });
  } catch (e) {
    return json(res, 502, {
      error: "Mesin terjemahannya lagi nggak bisa dihubungi. Coba lagi sebentar lagi ya.",
      reason: String(e?.message || e).slice(0, 80),
    });
  }
};

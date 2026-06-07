import OpenAI from "openai";
import type { WordCard } from "./types";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompts";

// 从环境变量构造客户端（在服务端调用）
function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("未配置 OPENAI_API_KEY，请在 .env.local 中填写");
  }
  const baseURL = process.env.OPENAI_BASE_URL || undefined;
  return new OpenAI({ apiKey, baseURL });
}

function getModel(): string {
  return process.env.OPENAI_MODEL || "gpt-4o-mini";
}

// 手写校验，避免引入 zod，保持依赖轻量
function isString(v: unknown): v is string {
  return typeof v === "string" && v.length > 0;
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function validateCard(raw: unknown, index: number): WordCard {
  if (!raw || typeof raw !== "object") {
    throw new Error(`第 ${index + 1} 个单词返回的不是对象`);
  }
  const c = raw as Record<string, unknown>;
  const required = ["word", "ipa", "pos", "meaningZh", "meaningEn", "etymology"];
  for (const k of required) {
    if (!isString(c[k])) {
      throw new Error(`第 ${index + 1} 个单词缺少字段 "${k}" 或非字符串`);
    }
  }
  if (!isStringArray(c.synonyms)) {
    throw new Error(`第 ${index + 1} 个单词 synonyms 字段格式错误`);
  }
  if (!isStringArray(c.antonyms)) {
    throw new Error(`第 ${index + 1} 个单词 antonyms 字段格式错误`);
  }
  if (!Array.isArray(c.examples) || c.examples.length !== 2) {
    throw new Error(`第 ${index + 1} 个单词必须包含恰好 2 个例句`);
  }
  const examples = c.examples.map((ex, ei) => {
    if (!ex || typeof ex !== "object") {
      throw new Error(`第 ${index + 1} 个单词例句 ${ei + 1} 不是对象`);
    }
    const e = ex as Record<string, unknown>;
    if (!isString(e.en) || !isString(e.zh)) {
      throw new Error(`第 ${index + 1} 个单词例句 ${ei + 1} 缺少 en/zh`);
    }
    return { en: e.en, zh: e.zh };
  });
  return {
    word: c.word as string,
    ipa: c.ipa as string,
    pos: c.pos as string,
    meaningZh: c.meaningZh as string,
    meaningEn: c.meaningEn as string,
    etymology: c.etymology as string,
    synonyms: c.synonyms,
    antonyms: c.antonyms,
    examples,
  };
}

export async function generateCards(words: string[]): Promise<WordCard[]> {
  const client = getClient();
  const model = getModel();

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(words) },
    ],
    response_format: { type: "json_object" },
    temperature: 0.4,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("AI 返回为空");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("AI 返回的不是合法 JSON");
  }

  const obj = parsed as { cards?: unknown };
  if (!Array.isArray(obj.cards)) {
    throw new Error("AI 返回缺少 cards 数组");
  }
  if (obj.cards.length !== words.length) {
    throw new Error(
      `AI 返回卡片数量(${obj.cards.length})与请求单词数(${words.length})不一致`
    );
  }
  return obj.cards.map((c, i) => validateCard(c, i));
}

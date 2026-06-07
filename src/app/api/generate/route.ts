import { NextResponse } from "next/server";
import { generateCards } from "@/lib/ai";
import type { GenerateRequest } from "@/lib/types";

// 调用 AI 可能耗时较久（多词 + 大模型），延长 Vercel/Next 函数超时
export const maxDuration = 60;
export const runtime = "nodejs";

function normalizeWords(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((w) => (typeof w === "string" ? w.trim() : ""))
    .filter((w) => w.length > 0 && w.length < 60)
    .slice(0, 30); // 单次最多 30 个单词，避免超时与 token 爆炸
}

export async function POST(req: Request) {
  let body: GenerateRequest;
  try {
    body = (await req.json()) as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }

  const words = normalizeWords(body.words);
  if (words.length === 0) {
    return NextResponse.json(
      { error: "请输入至少一个英文单词" },
      { status: 400 },
    );
  }

  try {
    const cards = await generateCards(words);
    return NextResponse.json({ cards });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "生成失败";
    // 区分配置错误（400）和上游错误（502）
    const status = msg.includes("OPENAI_API_KEY") ? 400 : 502;
    return NextResponse.json({ error: msg }, { status });
  }
}

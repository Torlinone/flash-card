"use client";

import { useState } from "react";

interface Props {
  loading: boolean;
  onGenerate: (words: string[]) => void;
}

// 用换行、逗号、分号拆分（不拆空格，以支持短语如 "give up"）
function parseWords(text: string): string[] {
  return text
    .split(/[,;，；\n\r]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0);
}

export default function WordInput({ loading, onGenerate }: Props) {
  const [text, setText] = useState("");

  const words = parseWords(text);

  function handleSubmit() {
    if (words.length === 0 || loading) return;
    onGenerate(words);
  }

  return (
    <div className="word-input-panel">
      <label className="label">输入英文单词或短语（换行、逗号或分号分隔）</label>
      <textarea
        className="word-textarea"
        rows={8}
        placeholder={"ephemeral\nubiquitous\ngive up\nlook forward to"}
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={loading}
      />
      <div className="word-input-footer">
        <span className="word-count">已识别 {words.length} 项（≤30）</span>
        <button
          type="button"
          className="primary-btn"
          onClick={handleSubmit}
          disabled={loading || words.length === 0}
        >
          {loading ? "生成中…" : "生成卡片"}
        </button>
      </div>
    </div>
  );
}

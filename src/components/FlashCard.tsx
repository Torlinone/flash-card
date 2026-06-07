"use client";

import { useState } from "react";
import type { WordCard, PerPage } from "@/lib/types";
import { speak } from "@/lib/speech";

interface Props {
  card: WordCard;
  perPage: PerPage;
  hideZh: boolean;
  onChange: (card: WordCard) => void;
}

// 根据每页卡片数，给卡片设置不同的密度类（控制字号/间距）
function densityClass(perPage: PerPage): string {
  if (perPage === 1) return "density-xl";
  if (perPage === 2) return "density-lg";
  if (perPage === 4) return "density-md";
  if (perPage === 6) return "density-sm";
  return "density-xs";
}

export default function FlashCard({ card, perPage, hideZh, onChange }: Props) {
  const [editing, setEditing] = useState(false);

  function update<K extends keyof WordCard>(key: K, value: WordCard[K]) {
    onChange({ ...card, [key]: value });
  }

  function updateExample(idx: number, key: "en" | "zh", value: string) {
    const examples = card.examples.map((e, i) =>
      i === idx ? { ...e, [key]: value } : e,
    );
    onChange({ ...card, examples });
  }

  return (
    <div
      className={`flash-card ${densityClass(perPage)} ${hideZh ? "hide-zh" : ""}`}
    >
      {/* 头部：单词 + 音标 + 词性 + 发音 + 编辑按钮 */}
      <div className="flash-card-header">
        <div className="flash-card-title">
          {editing ? (
            <input
              className="edit-input word-input"
              value={card.word}
              onChange={(e) => update("word", e.target.value)}
            />
          ) : (
            <span className="word">{card.word}</span>
          )}
          <button
            type="button"
            className="speak-btn no-print"
            title="朗读"
            onClick={() => speak(card.word)}
          >
            🔊
          </button>
        </div>
        <div className="flash-card-meta">
          {editing ? (
            <>
              <input
                className="edit-input ipa-input"
                value={card.ipa}
                onChange={(e) => update("ipa", e.target.value)}
              />
              <input
                className="edit-input pos-input"
                value={card.pos}
                onChange={(e) => update("pos", e.target.value)}
              />
            </>
          ) : (
            <>
              <span className="ipa">{card.ipa}</span>
              <span className="pos">{card.pos}</span>
            </>
          )}
          <button
            type="button"
            className="edit-btn no-print"
            title={editing ? "完成" : "编辑"}
            onClick={() => setEditing(!editing)}
          >
            {editing ? "✓" : "✎"}
          </button>
        </div>
      </div>

      {/* 释义 */}
      <div className="flash-card-meanings">
        <div className="meaning-zh">
          {editing ? (
            <textarea
              className="edit-input"
              value={card.meaningZh}
              onChange={(e) => update("meaningZh", e.target.value)}
            />
          ) : (
            card.meaningZh
          )}
        </div>
        <div className="meaning-en">
          {editing ? (
            <textarea
              className="edit-input"
              value={card.meaningEn}
              onChange={(e) => update("meaningEn", e.target.value)}
            />
          ) : (
            card.meaningEn
          )}
        </div>
      </div>

      {/* 例句 */}
      <ul className="flash-card-examples">
        {card.examples.map((ex, i) => (
          <li key={i} className="example">
            <div className="example-en">
              {editing ? (
                <textarea
                  className="edit-input"
                  value={ex.en}
                  onChange={(e) => updateExample(i, "en", e.target.value)}
                />
              ) : (
                ex.en
              )}
            </div>
            <div className="example-zh">
              {editing ? (
                <textarea
                  className="edit-input"
                  value={ex.zh}
                  onChange={(e) => updateExample(i, "zh", e.target.value)}
                />
              ) : (
                ex.zh
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* 词根 / 记忆法 */}
      <div className="flash-card-etymology">
        <span className="label">记忆：</span>
        {editing ? (
          <textarea
            className="edit-input"
            value={card.etymology}
            onChange={(e) => update("etymology", e.target.value)}
          />
        ) : (
          card.etymology
        )}
      </div>

      {/* 同/反义词 */}
      <div className="flash-card-syn-ant">
        {card.synonyms.length > 0 && (
          <div className="synonyms">
            <span className="label">近义：</span>
            {editing ? (
              <input
                className="edit-input"
                value={card.synonyms.join(", ")}
                onChange={(e) =>
                  update(
                    "synonyms",
                    e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
              />
            ) : (
              card.synonyms.join(", ")
            )}
          </div>
        )}
        {card.antonyms.length > 0 && (
          <div className="antonyms">
            <span className="label">反义：</span>
            {editing ? (
              <input
                className="edit-input"
                value={card.antonyms.join(", ")}
                onChange={(e) =>
                  update(
                    "antonyms",
                    e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
              />
            ) : (
              card.antonyms.join(", ")
            )}
          </div>
        )}
      </div>
    </div>
  );
}

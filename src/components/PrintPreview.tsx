"use client";

import type { WordCard, AppSettings } from "@/lib/types";
import A4Page from "./A4Page";
import FlashCard from "./FlashCard";

interface Props {
  cards: WordCard[];
  settings: AppSettings;
  onChangeCard: (index: number, card: WordCard) => void;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export default function PrintPreview({ cards, settings, onChangeCard }: Props) {
  if (cards.length === 0) {
    return (
      <div className="empty-state">
        在左侧输入单词并点击「生成卡片」开始
      </div>
    );
  }

  const pages = chunk(cards, settings.perPage);

  return (
    <div className="print-preview">
      {pages.map((pageCards, pageIdx) => (
        <A4Page
          key={pageIdx}
          perPage={settings.perPage}
          pageIndex={pageIdx}
          totalPages={pages.length}
        >
          {pageCards.map((card, i) => {
            const globalIdx = pageIdx * settings.perPage + i;
            return (
              <FlashCard
                key={globalIdx}
                card={card}
                perPage={settings.perPage}
                hideZh={settings.hideZh}
                onChange={(c) => onChangeCard(globalIdx, c)}
              />
            );
          })}
        </A4Page>
      ))}
    </div>
  );
}

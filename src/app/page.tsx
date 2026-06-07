"use client";

import { useState, useSyncExternalStore } from "react";
import WordInput from "@/components/WordInput";
import SettingsPanel from "@/components/SettingsPanel";
import PrintPreview from "@/components/PrintPreview";
import HistoryDrawer from "@/components/HistoryDrawer";
import PrintHistoryDrawer from "@/components/PrintHistoryDrawer";
import {
  subscribe,
  loadSettings,
  saveSettings,
  loadHistory,
  addHistory,
  deleteHistory,
  clearHistory,
  loadPrintHistory,
  addPrintHistory,
  deletePrintHistory,
  clearPrintHistory,
  getSettingsServerSnapshot,
  getHistoryServerSnapshot,
  getPrintHistoryServerSnapshot,
} from "@/lib/storage";
import {
  type AppSettings,
  type WordCard,
  type HistoryItem,
  type PrintHistoryItem,
} from "@/lib/types";

export default function Home() {
  // 派生自 localStorage 的状态：用 useSyncExternalStore，
  // hydration 时返回 server 快照（默认值），客户端挂载后切到真实存储。
  const settings = useSyncExternalStore(
    subscribe,
    loadSettings,
    getSettingsServerSnapshot,
  );
  const history = useSyncExternalStore(
    subscribe,
    loadHistory,
    getHistoryServerSnapshot,
  );
  const printHistory = useSyncExternalStore(
    subscribe,
    loadPrintHistory,
    getPrintHistoryServerSnapshot,
  );

  // 会话内的工作状态
  const [cards, setCards] = useState<WordCard[]>([]);
  const [words, setWords] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [printHistoryOpen, setPrintHistoryOpen] = useState(false);

  function updateSettings(s: AppSettings) {
    saveSettings(s); // 写入后自动通知所有订阅者
  }

  async function handleGenerate(ws: string[]) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words: ws }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `请求失败 (${res.status})`);
      }
      const newCards: WordCard[] = data.cards;
      setWords(ws);
      setCards(newCards);
      addHistory(ws, newCards);
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setLoading(false);
    }
  }

  function handleChangeCard(index: number, card: WordCard) {
    setCards((prev) => prev.map((c, i) => (i === index ? card : c)));
  }

  function handlePrint() {
    if (cards.length === 0) return;
    addPrintHistory(words, cards, settings);
    setTimeout(() => window.print(), 50);
  }

  // 历史词表
  function loadHistoryItem(item: HistoryItem) {
    setWords(item.words);
    setCards(item.cards);
    setHistoryOpen(false);
  }
  function handleDeleteHistory(id: string) {
    deleteHistory(id);
  }
  function handleClearHistory() {
    if (!confirm("确认清空所有历史词表？")) return;
    clearHistory();
  }

  // 打印历史
  function loadPrintItem(item: PrintHistoryItem) {
    setWords(item.words);
    setCards(item.cards);
    updateSettings(item.settings);
    setPrintHistoryOpen(false);
  }
  function reprintItem(item: PrintHistoryItem) {
    setWords(item.words);
    setCards(item.cards);
    updateSettings(item.settings);
    setPrintHistoryOpen(false);
    setTimeout(() => {
      addPrintHistory(item.words, item.cards, item.settings);
      window.print();
    }, 100);
  }
  function handleDeletePrintHistory(id: string) {
    deletePrintHistory(id);
  }
  function handleClearPrintHistory() {
    if (!confirm("确认清空所有打印历史？")) return;
    clearPrintHistory();
  }

  return (
    <div className="app-shell">
      {/* 左侧操作栏 */}
      <aside className="sidebar no-print">
        <div>
          <h1>📚 单词学习卡</h1>
          <p className="subtitle">输入单词 · AI 生成 · A4 打印</p>
        </div>

        <div>
          <div className="section-title">输入</div>
          <WordInput loading={loading} onGenerate={handleGenerate} />
        </div>

        <div>
          <div className="section-title">排版与打印</div>
          <SettingsPanel
            settings={settings}
            onChange={updateSettings}
            onPrint={handlePrint}
            canPrint={cards.length > 0 && !loading}
          />
        </div>

        <div>
          <div className="section-title">历史</div>
          <div className="sidebar-row">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setHistoryOpen(true)}
            >
              历史词表 ({history.length})
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setPrintHistoryOpen(true)}
            >
              打印历史 ({printHistory.length})
            </button>
          </div>
        </div>
      </aside>

      {/* 右侧 A4 预览 */}
      <main className="main">
        {error && <div className="error-banner no-print">⚠ {error}</div>}
        <PrintPreview
          cards={cards}
          settings={settings}
          onChangeCard={handleChangeCard}
        />
      </main>

      {/* 抽屉 */}
      <HistoryDrawer
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onLoad={loadHistoryItem}
        onDelete={handleDeleteHistory}
        onClear={handleClearHistory}
      />
      <PrintHistoryDrawer
        open={printHistoryOpen}
        items={printHistory}
        onClose={() => setPrintHistoryOpen(false)}
        onLoad={loadPrintItem}
        onReprint={reprintItem}
        onDelete={handleDeletePrintHistory}
        onClear={handleClearPrintHistory}
      />
    </div>
  );
}

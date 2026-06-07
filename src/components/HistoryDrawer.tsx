"use client";

import type { HistoryItem } from "@/lib/types";

interface Props {
  open: boolean;
  items: HistoryItem[];
  onClose: () => void;
  onLoad: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function preview(words: string[]): string {
  const head = words.slice(0, 3).join(", ");
  return words.length > 3 ? `${head}, … (${words.length} 词)` : `${head} (${words.length} 词)`;
}

export default function HistoryDrawer({
  open,
  items,
  onClose,
  onLoad,
  onDelete,
  onClear,
}: Props) {
  if (!open) return null;
  return (
    <div className="drawer-mask no-print" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <header className="drawer-header">
          <h3>历史词表</h3>
          <button type="button" className="icon-btn" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="drawer-body">
          {items.length === 0 ? (
            <p className="empty">暂无历史</p>
          ) : (
            <ul className="history-list">
              {items.map((it) => (
                <li key={it.id} className="history-item">
                  <div className="history-item-main">
                    <div className="history-item-time">
                      {formatTime(it.createdAt)}
                    </div>
                    <div className="history-item-preview">
                      {preview(it.words)}
                    </div>
                  </div>
                  <div className="history-item-actions">
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => onLoad(it)}
                    >
                      加载
                    </button>
                    <button
                      type="button"
                      className="ghost-btn danger"
                      onClick={() => onDelete(it.id)}
                    >
                      删除
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 && (
          <footer className="drawer-footer">
            <button type="button" className="ghost-btn danger" onClick={onClear}>
              清空全部
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}

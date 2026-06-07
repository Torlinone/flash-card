"use client";

import type { AppSettings, PerPage } from "@/lib/types";

interface Props {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
  onPrint: () => void;
  canPrint: boolean;
}

const PER_PAGE_OPTIONS: PerPage[] = [1, 2, 4, 6, 8];

export default function SettingsPanel({
  settings,
  onChange,
  onPrint,
  canPrint,
}: Props) {
  return (
    <div className="settings-panel">
      <div className="setting-row">
        <label>每页卡片数</label>
        <select
          value={settings.perPage}
          onChange={(e) =>
            onChange({ ...settings, perPage: Number(e.target.value) as PerPage })
          }
        >
          {PER_PAGE_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {n} 张/页
            </option>
          ))}
        </select>
      </div>

      <div className="setting-row">
        <label>
          <input
            type="checkbox"
            checked={settings.hideZh}
            onChange={(e) =>
              onChange({ ...settings, hideZh: e.target.checked })
            }
          />
          隐藏中文（背单词模式）
        </label>
      </div>

      <button
        type="button"
        className="primary-btn print-btn"
        disabled={!canPrint}
        onClick={onPrint}
      >
        🖨 打印 / 导出 PDF
      </button>
      <p className="hint">
        提示：打印对话框中选择「另存为 PDF」即可导出。
      </p>
    </div>
  );
}

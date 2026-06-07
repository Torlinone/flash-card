import type {
  AppSettings,
  HistoryItem,
  PrintHistoryItem,
  WordCard,
} from "./types";
import { DEFAULT_SETTINGS } from "./types";

const KEY_HISTORY = "flashcard:history";
const KEY_PRINT_HISTORY = "flashcard:printHistory";
const KEY_SETTINGS = "flashcard:settings";

const MAX_HISTORY = 50;
const MAX_PRINT_HISTORY = 50;

// 仅在浏览器中调用；服务器端调用时返回安全默认值
function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function genId(): string {
  // 不依赖 crypto.randomUUID（旧浏览器兼容）
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

// ---------------- 订阅机制（供 useSyncExternalStore 使用） ----------------

const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // 跨 tab 同步：监听其他窗口的 storage 事件
  const onStorage = (e: StorageEvent) => {
    if (
      e.key === KEY_HISTORY ||
      e.key === KEY_PRINT_HISTORY ||
      e.key === KEY_SETTINGS
    ) {
      listener();
    }
  };
  if (isBrowser()) {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (isBrowser()) {
      window.removeEventListener("storage", onStorage);
    }
  };
}

// ---------------- 通用读写 ----------------

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    emit();
  } catch {
    // 容量超限等，静默失败
  }
}

// ---------------- 设置 ----------------

// 缓存对象身份，避免每次 useSyncExternalStore 拿到新引用引发 infinite loop
let cachedSettings: AppSettings | null = null;
let cachedSettingsRaw = "";

export function loadSettings(): AppSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  const raw = localStorage.getItem(KEY_SETTINGS) ?? "";
  if (raw === cachedSettingsRaw && cachedSettings) return cachedSettings;
  cachedSettingsRaw = raw;
  const parsed = readJson<Partial<AppSettings>>(KEY_SETTINGS, {});
  cachedSettings = { ...DEFAULT_SETTINGS, ...parsed };
  return cachedSettings;
}

export function saveSettings(s: AppSettings): void {
  writeJson(KEY_SETTINGS, s);
  cachedSettings = s;
  cachedSettingsRaw = JSON.stringify(s);
}

// ---------------- 历史词表（输入侧） ----------------

let cachedHistory: HistoryItem[] | null = null;
let cachedHistoryRaw = "";

export function loadHistory(): HistoryItem[] {
  if (!isBrowser()) return [];
  const raw = localStorage.getItem(KEY_HISTORY) ?? "";
  if (raw === cachedHistoryRaw && cachedHistory) return cachedHistory;
  cachedHistoryRaw = raw;
  cachedHistory = readJson<HistoryItem[]>(KEY_HISTORY, []);
  return cachedHistory;
}

function persistHistory(list: HistoryItem[]) {
  writeJson(KEY_HISTORY, list);
  cachedHistory = list;
  cachedHistoryRaw = JSON.stringify(list);
}

export function addHistory(words: string[], cards: WordCard[]): HistoryItem {
  const item: HistoryItem = {
    id: genId(),
    createdAt: Date.now(),
    words,
    cards,
  };
  const list = [item, ...loadHistory()];
  if (list.length > MAX_HISTORY) list.length = MAX_HISTORY;
  persistHistory(list);
  return item;
}

export function deleteHistory(id: string): void {
  persistHistory(loadHistory().filter((h) => h.id !== id));
}

export function clearHistory(): void {
  persistHistory([]);
}

// ---------------- 打印历史（输出侧，含设置快照） ----------------

let cachedPrintHistory: PrintHistoryItem[] | null = null;
let cachedPrintHistoryRaw = "";

export function loadPrintHistory(): PrintHistoryItem[] {
  if (!isBrowser()) return [];
  const raw = localStorage.getItem(KEY_PRINT_HISTORY) ?? "";
  if (raw === cachedPrintHistoryRaw && cachedPrintHistory) {
    return cachedPrintHistory;
  }
  cachedPrintHistoryRaw = raw;
  cachedPrintHistory = readJson<PrintHistoryItem[]>(KEY_PRINT_HISTORY, []);
  return cachedPrintHistory;
}

function persistPrintHistory(list: PrintHistoryItem[]) {
  writeJson(KEY_PRINT_HISTORY, list);
  cachedPrintHistory = list;
  cachedPrintHistoryRaw = JSON.stringify(list);
}

export function addPrintHistory(
  words: string[],
  cards: WordCard[],
  settings: AppSettings,
): PrintHistoryItem {
  const item: PrintHistoryItem = {
    id: genId(),
    printedAt: Date.now(),
    words,
    cards,
    settings,
  };
  const list = [item, ...loadPrintHistory()];
  if (list.length > MAX_PRINT_HISTORY) list.length = MAX_PRINT_HISTORY;
  persistPrintHistory(list);
  return item;
}

export function deletePrintHistory(id: string): void {
  persistPrintHistory(loadPrintHistory().filter((h) => h.id !== id));
}

export function clearPrintHistory(): void {
  persistPrintHistory([]);
}

// ---------------- SSR 安全的快照（getServerSnapshot） ----------------
// 必须返回稳定的引用，否则 useSyncExternalStore 会进入无限循环

const EMPTY_HISTORY: HistoryItem[] = [];
const EMPTY_PRINT_HISTORY: PrintHistoryItem[] = [];

export function getSettingsServerSnapshot(): AppSettings {
  return DEFAULT_SETTINGS;
}
export function getHistoryServerSnapshot(): HistoryItem[] {
  return EMPTY_HISTORY;
}
export function getPrintHistoryServerSnapshot(): PrintHistoryItem[] {
  return EMPTY_PRINT_HISTORY;
}

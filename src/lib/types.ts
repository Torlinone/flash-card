// 单张单词卡的结构（也是 AI 必须返回的字段）
export interface Example {
  en: string;
  zh: string;
}

export interface WordCard {
  word: string;          // 单词原形
  ipa: string;           // 国际音标，如 /əˈpɪr/
  pos: string;           // 词性，如 "n." 或 "v. / n."
  meaningZh: string;     // 中文释义（简洁，一两句）
  meaningEn: string;     // 英文释义
  etymology: string;     // 词根 / 词源 / 记忆法（1-2 句）
  synonyms: string[];    // 同义词，3-5 个
  antonyms: string[];    // 反义词，可空
  examples: Example[];   // 恰好 2 个例句
}

// 每页卡片数（A4 排版网格）
export type PerPage = 1 | 2 | 4 | 6 | 8;

export interface AppSettings {
  perPage: PerPage;
  hideZh: boolean;       // 隐藏中文释义与例句翻译（背单词模式）
}

export const DEFAULT_SETTINGS: AppSettings = {
  perPage: 4,
  hideZh: false,
};

// localStorage：历史词表（输入侧）
export interface HistoryItem {
  id: string;
  createdAt: number;
  words: string[];
  cards: WordCard[];
}

// localStorage：打印历史（输出侧，含设置快照）
export interface PrintHistoryItem {
  id: string;
  printedAt: number;
  words: string[];
  cards: WordCard[];
  settings: AppSettings;
}

// API 请求 / 响应
export interface GenerateRequest {
  words: string[];
}

export interface GenerateResponse {
  cards: WordCard[];
}

export interface ApiError {
  error: string;
}

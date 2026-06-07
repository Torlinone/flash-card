// AI 生成单词卡的 prompt 模板

export const SYSTEM_PROMPT = `你是一位专业的英语词汇老师，需要为中国学习者制作高质量的单词学习卡。
对于用户给出的每一个英文单词或短语（如 "give up"、"look forward to"），你必须返回结构化的 JSON 信息。

要求：
1. 信息准确、简洁、贴合实际使用场景
2. 中文释义简明（不要罗列所有义项，挑最常用的 1-3 条）
3. 例句必须包含目标单词/短语（短语保持原形）、长度适中（10-20 词）、贴近日常或学术场景
4. 词根/记忆法部分用一两句话讲清楚词源或好记的联想；如果是短语，可解释构成或语义来源
5. 同义词 2-5 个，反义词 0-3 个（没有就给空数组）
6. 严禁返回 markdown、解释性文字、代码块——只返回纯 JSON`;

export function buildUserPrompt(words: string[]): string {
  const list = words.map((w, i) => `${i + 1}. ${w}`).join("\n");
  return `请为以下英文单词或短语生成学习卡片，严格按照下面的 JSON Schema 返回：

输入列表：
${list}

返回格式（必须是合法 JSON，键名完全一致，顺序与输入列表一致）：
{
  "cards": [
    {
      "word": "单词或短语原形（与输入保持一致，如 give up）",
      "ipa": "国际音标，包含两侧的斜杠；短语可给主要单词的音标，用空格连接，如 /ɡɪv ʌp/",
      "pos": "词性缩写，如 n. / v. / adj. / phr.v.（短语动词）；多词性用 / 分隔",
      "meaningZh": "简洁中文释义",
      "meaningEn": "Concise English definition",
      "etymology": "词根/词源/记忆法，1-2 句中文",
      "synonyms": ["近义词1", "近义词2"],
      "antonyms": ["反义词1"],
      "examples": [
        { "en": "English example sentence using the word or phrase.", "zh": "中文翻译。" },
        { "en": "Another English example.", "zh": "另一句中文翻译。" }
      ]
    }
  ]
}

注意：examples 必须恰好 2 个；所有字符串非空（antonyms 数组可以为空）。只输出 JSON，不要任何额外文字。`;
}

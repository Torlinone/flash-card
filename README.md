# 📚 单词学习卡 · A4 打印

一个用于学习英文单词的小应用：输入若干单词 → 调用 AI 自动生成结构化学习卡（音标、词性、中英释义、词根/记忆法、同/反义词、2 个例句）→ 按 A4 排版，浏览器一键打印或导出 PDF。

## ✨ 功能

- **AI 自动生成**：输入单词列表，调用任意 OpenAI 兼容接口（OpenAI / 智谱 GLM / DeepSeek / Moonshot / OpenRouter…）生成学习卡
- **丰富字段**：音标（IPA）、词性、中文释义、英文释义、词根/记忆法、同义词、反义词、2 个中英例句
- **A4 打印排版**：每页可选 1 / 2 / 4 / 6 / 8 张卡片，自动分页
- **导出 PDF**：通过浏览器原生打印对话框的「另存为 PDF」即可
- **背单词模式**：一键隐藏中文释义
- **发音**：基于浏览器 Web Speech API，点击 🔊 朗读单词
- **卡片可编辑**：生成后任意修改字段
- **历史词表**：自动保存每次输入的单词（最近 50 条）
- **打印历史**：自动保存每次打印的快照（含设置），可一键再次打印

## 🚀 快速开始

### 1. 配置 AI Key

复制环境变量模板并填入你的 Key：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local`：

```bash
# 必填：API Key
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxx

# 可选：base URL（默认 https://api.openai.com/v1）
# 智谱 GLM:    https://open.bigmodel.cn/api/paas/v4
# DeepSeek:    https://api.deepseek.com/v1
# Moonshot:    https://api.moonshot.cn/v1
# OpenRouter:  https://openrouter.ai/api/v1
OPENAI_BASE_URL=https://api.openai.com/v1

# 可选：模型名（默认 gpt-4o-mini）
OPENAI_MODEL=gpt-4o-mini
```

### 2. 启动

```bash
npm install   # 首次
npm run dev
```

浏览器访问 <http://localhost:3000>。

### 3. 使用

1. 左侧文本框中输入英文单词，用换行、逗号或空格分隔（单次≤30 个）
2. 点击「生成卡片」，等待 AI 返回
3. 右侧即可看到 A4 排版的卡片预览
4. 在设置中调整「每页卡片数」和「是否隐藏中文」
5. 点击「🖨 打印 / 导出 PDF」
   - 在浏览器打印对话框中选择打印机即可纸质打印
   - 或选择「另存为 PDF」即可导出 PDF 文件
6. 在左下「打印历史」抽屉中查看历史打印记录，点击「再次打印」即可复印

## 🛠 技术栈

- **Next.js 15**（App Router）+ **React 19** + **TypeScript**
- **Tailwind CSS 4** + 自定义 A4 打印样式
- **OpenAI SDK**（兼容任意 OpenAI 兼容端点）
- **localStorage** 持久化历史与设置（无后端数据库）
- **Web Speech API** 用于发音

## 📁 项目结构

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # 主页装配
│   ├── globals.css                 # 全局样式 + A4 打印样式
│   └── api/generate/route.ts       # AI 生成接口
├── components/
│   ├── FlashCard.tsx               # 单张卡片（含编辑、发音）
│   ├── A4Page.tsx                  # 单页 A4 容器
│   ├── PrintPreview.tsx            # 多页 A4 预览（自动分页）
│   ├── WordInput.tsx               # 单词输入区
│   ├── SettingsPanel.tsx           # 排版与打印设置
│   ├── HistoryDrawer.tsx           # 历史词表（输入侧）
│   └── PrintHistoryDrawer.tsx      # 打印历史（输出侧，含快照）
└── lib/
    ├── types.ts                    # 类型定义
    ├── prompts.ts                  # AI prompt 模板
    ├── ai.ts                       # OpenAI 客户端封装 + 结构校验
    ├── storage.ts                  # localStorage 订阅式封装
    └── speech.ts                   # Web Speech API 包装
```

## ⚙️ 打印小贴士

- **页边距**：CSS 已设置 `@page { margin: 0 }` 并由卡片自己提供内边距，打印对话框中"边距"建议选「默认」或「无」
- **背景图形**：如果想要卡片边框颜色完整呈现，在打印对话框「更多设置」中勾选 **背景图形 / Background graphics**
- **缩放**：选择「100% / 实际大小」以保证 A4 精确尺寸
- **每页卡片数**：1 张/页适合教学/墙贴；4 张/页适合日常背诵；8 张/页适合密集复习

## 🔐 安全说明

- API Key 仅存放在服务端的 `.env.local`，前端永远看不到
- 所有 AI 调用通过 `/api/generate` 路由代理
- `.env.local` 已在 `.gitignore` 中

## 📝 故障排查

| 现象 | 排查 |
| --- | --- |
| 提示「未配置 OPENAI_API_KEY」 | 检查 `.env.local`，重启 `npm run dev` |
| AI 返回 JSON 解析失败 | 换一个更稳定的模型（如 `gpt-4o`、`glm-4-plus`） |
| 打印时卡片被截断 | 减少「每页卡片数」或缩短输入字段长度 |
| 卡片边框颜色丢失 | 在浏览器打印对话框中勾选「背景图形」 |
| 发音无声音 | 仅在桌面 Chrome / Edge 上稳定支持，Firefox 部分系统无声 |

## 📄 License

MIT

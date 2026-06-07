// 浏览器 Web Speech API 的薄封装
export function speak(text: string, lang: string = "en-US"): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  // 取消正在播放的，避免叠音
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = 0.9;
  window.speechSynthesis.speak(utter);
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function startListening(onText: (t: string) => void, onEnd: (seconds: number) => void) {
  const w = window as any;
  const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Recognition) return null;
  const rec = new Recognition();
  rec.continuous = true;
  rec.lang = 'en-US';
  const started = Date.now();

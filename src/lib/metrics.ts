const FILLERS = /\b(um+|uh+|like|you know|basically|actually)\b/gi;

export function speechMetrics(text: string, seconds: number) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return {
    words,
    fillers: (text.match(FILLERS) ?? []).length,
    wpm: seconds > 0 ? Math.round((words / seconds) * 60) : 0,
  };
}

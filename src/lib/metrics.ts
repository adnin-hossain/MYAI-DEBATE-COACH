const FILLERS = /\b(um+|uh+|like|you know|basically|actually)\b/gi;

export function speechMetrics(text: string, seconds: number) {

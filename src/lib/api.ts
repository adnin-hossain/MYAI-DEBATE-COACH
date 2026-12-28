import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

export type Turn = { role: 'user' | 'assistant'; content: string };
export type Report = Record<string, string | number>;

export async function askCoach(body: { mode: 'reply' | 'report'; topic: string; side: string; level: string; turns: Turn[] }) {
  const { data, error } = await supabase.functions.invoke('debate', { body });
  if (error) throw error;
  return data.reply as string;
}

export async function saveSession(topic: string, report: Report) {
  const { error } = await supabase.from('sessions').insert({ topic, report });
  if (error) throw error;
}

export async function listSessions() {
  const { data, error } = await supabase.from('sessions').select('id, topic, report, created_at').order('created_at');
  if (error) throw error;
  return data as { id: string; topic: string; report: Report; created_at: string }[];
}

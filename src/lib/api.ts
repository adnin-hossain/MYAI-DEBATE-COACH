import { createClient } from '@supabase/supabase-js';

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

export type Turn = { role: 'user' | 'assistant'; content: string };

export async function askCoach(body: { mode: 'reply' | 'report'; topic: string; side: string; level: string; turns: Turn[] }) {

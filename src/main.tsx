import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Session } from '@supabase/supabase-js';
import App from './App';
import Login from './Login';
import { supabase } from './lib/api';
import './styles.css';

function Root() {
  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session ? <App key={session.user.id} /> : <Login />;
}

createRoot(document.getElementById('root')!).render(<Root />);

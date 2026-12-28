import { useState } from 'react';
import { supabase } from './lib/api';

export default function Login() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');

  async function submit(register: boolean) {
    const { data, error } = register
      ? await supabase.auth.signUp({ email, password, options: { data: { name } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setNote(error ? error.message : register && !data.session ? 'Check your email to confirm your account.' : '');
  }

  return (
    <main>
      <h1>AI Debate Coach</h1>
      <input placeholder="Name (for new accounts)" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={() => submit(false)}>Log in</button>{' '}
      <button onClick={() => submit(true)}>Register</button>
      <p role="status">{note}</p>
    </main>
  );
}

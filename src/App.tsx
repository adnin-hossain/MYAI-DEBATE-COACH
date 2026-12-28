import { useRef, useState } from 'react';
import { askCoach, saveSession, supabase, Report, Turn } from './lib/api';
import Camera from './Camera';
import Progress from './Progress';
import { speechMetrics } from './lib/metrics';
import { startListening } from './lib/speech';

export default function App() {
  const [topic, setTopic] = useState('School uniforms should be mandatory');
  const [side, setSide] = useState('for');
  const [level, setLevel] = useState('beginner');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [report, setReport] = useState<Report>();
  const [version, setVersion] = useState(0);
  const face = useRef({ frames: 0, face: 0, smile: 0 }).current;
  const replyAt = useRef(0);
  const [busy, setBusy] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const [listening, setListening] = useState(false);

  async function send(mode: 'reply' | 'report') {
    const next: Turn[] = mode === 'reply' ? [...turns, { role: 'user', content: text }] : turns;
    setBusy(true);
    try {
      const reply = await askCoach({ mode, topic, side, level, turns: next });
      if (mode === 'report') {
        const result: Report = JSON.parse(reply);
        if (face.frames) {
          result['face visible %'] = Math.round((face.face / face.frames) * 100);
          result['smiling %'] = Math.round((face.smile / face.frames) * 100);
        }
        setReport(result);
        await saveSession(topic, result).then(
          () => { setVersion((v) => v + 1); setNote('Report saved.'); },
          () => setNote('Report shown, but it could not be saved.'),
        );
      }
      else {
        setTurns([...next, { role: 'assistant', content: reply }]);
        setText('');
        replyAt.current = Date.now();
      }
    } catch {
      setNote('Could not reach the coach. Check your Supabase setup and try again.');
    }
    setBusy(false);
  }

  function toggleMic() {
    if (listening) return stop.current?.();
    stop.current = startListening(setText, (seconds) => {
      setListening(false);
      setText((t) => {
        const m = speechMetrics(t, seconds);
        setNote(`${m.words} words, ${m.wpm} per minute, ${m.fillers} filler words, ${Math.round(seconds)}s spoken, ${replyAt.current ? Math.max(0, Math.round((Date.now() - replyAt.current) / 1000 - seconds)) : 0}s to respond`);
        return t;
      });
    });
    if (stop.current) setListening(true);
    else setNote('Voice input is not supported in this browser. Try Chrome.');
  }

  return (
    <main>
      <h1>AI Debate Coach</h1>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
      <Camera stats={face} />
      <input aria-label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <select aria-label="Side" value={side} onChange={(e) => setSide(e.target.value)}>
        <option>for</option><option>against</option>
      </select>{' '}
      <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)}>
        <option>beginner</option><option>intermediate</option><option>advanced</option>
      </select>
      {turns.map((t, i) => (
        <p key={i} className={t.role === 'user' ? 'turn' : 'turn ai'}>{t.content}</p>
      ))}
      <textarea aria-label="Your argument" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={toggleMic}>{listening ? 'Stop recording' : 'Speak'}</button>{' '}
      <button disabled={busy || !text.trim()} onClick={() => send('reply')}>Send argument</button>{' '}
      <button disabled={busy || !turns.length} onClick={() => send('report')}>Get report</button>
      <p role="status">{busy ? 'Thinking…' : note}</p>
      {report && (
        <section>
          <h2>Your report</h2>
          {Object.entries(report).map(([k, v]) => <p key={k}><b>{k}</b>: {v}</p>)}
        </section>
      )}
      <Progress version={version} />
    </main>
  );
}

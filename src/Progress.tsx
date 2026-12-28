import { useEffect, useState } from 'react';
import { listSessions } from './lib/api';

const SCORES = ['logic', 'relevance', 'evidence', 'persuasiveness', 'clarity', 'rebuttal'];

export default function Progress({ version }: { version: number }) {
  const [rows, setRows] = useState<{ id: string; topic: string; score: number; date: string }[]>([]);
  const [note, setNote] = useState('No debates saved yet.');

  useEffect(() => {
    listSessions()
      .then((list) => setRows(list.map((s) => ({
        id: s.id,
        topic: s.topic,
        date: new Date(s.created_at).toLocaleDateString(),
        score: SCORES.reduce((sum, k) => sum + Number(s.report[k] ?? 0), 0) / SCORES.length,
      }))))
      .catch(() => setNote('Could not load your history.'));
  }, [version]);

  return (
    <section>
      <h2>Your progress</h2>
      {!rows.length && <p>{note}</p>}
      {rows.map((r) => (
        <div key={r.id}>
          <div>{r.date}: {r.topic} ({r.score.toFixed(1)} / 10)</div>
          <meter style={{ width: '100%' }} min={0} max={10} value={r.score} />
        </div>
      ))}
    </section>
  );
}

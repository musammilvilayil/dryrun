import { useEffect, useState } from 'react';
import { sector, SECTORS } from '../data/data.js';

let cache = null;
export function Chair({ id, className = '' }) {
  const [src, set] = useState(cache);
  useEffect(() => { if (!cache) import('../lib/chairs.js').then(m => m.thumbs()).then(p => { cache = p; set(p); }).catch(() => {}); }, []);
  return <span className={'chair ' + className} style={{ '--seat': sector(id).color }} aria-hidden="true">{src && <img src={src[id]} alt="" />}</span>;
}
export const Empty = ({ children }) => <div className="empty">{children}</div>;
export function SectorPick({ value, onChange, all, label = 'Sector' }) {
  return <div className="picks" role="group" aria-label={label}>
    {all && <button aria-pressed={!value} onClick={() => onChange('')}>All</button>}
    {SECTORS.map(s => <button key={s.id} aria-pressed={value === s.id} style={{ '--seat': s.color }} onClick={() => onChange(s.id)}><i />{s.name}</button>)}
  </div>;
}
export function PersonForm({ onSave, button }) {
  const [f, set] = useState({ name: '', email: '', role: 'student', sector: 'hr', about: '' }), [err, setErr] = useState('');
  const on = k => e => set({ ...f, [k]: e.target.value });
  return <form className="form" onSubmit={e => { e.preventDefault(); const p = f.role === 'mentor' ? f : { name: f.name, email: f.email, role: f.role }; const bad = onSave(p); setErr(bad || ''); if (!bad) set({ ...f, name: '', email: '', about: '' }); }}>
    <div className="two" role="group" aria-label="Account type">{['student', 'mentor'].map(r => <button type="button" key={r} aria-pressed={f.role === r} onClick={() => set({ ...f, role: r })}>{r === 'student' ? 'Student' : 'Mentor'}</button>)}</div>
    <label>Name<input required pattern=".*\S.*" autoComplete="name" value={f.name} onChange={on('name')} /></label>
    <label>Email<input required type="email" autoComplete="email" value={f.email} onChange={on('email')} /></label>
    {f.role === 'mentor' && <><label>Sector<select value={f.sector} onChange={on('sector')}>{SECTORS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>One line about you<input required maxLength={90} value={f.about} onChange={on('about')} /></label></>}
    {err && <p className="err" role="alert">{err}</p>}
    <button className="btn">{button}</button>
  </form>;
}

/* What the check of an answer found. n: the result of review() */
export function Notes({ n }) {
  return <div className="notes">
    <p className="next">{n.next}</p>
    {!!n.hit.length && <p><b>You covered</b> {n.hit.join(', ')}.</p>}
    {!!n.miss.length && <p><b>Not heard yet</b> {n.miss.join(', ')}.</p>}
    <p><b>How to approach it</b> {n.tip}</p>
  </div>;
}

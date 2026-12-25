import { useRef, useState } from 'react';
import { sector, SECTORS } from '../data/data.js';
import { act, booked, person, useStore } from '../data/store.js';
import { first, local, tomorrow, when } from '../lib/format.js';
import { go } from '../lib/router.js';
import { Chair, Empty, SectorPick } from '../components/ui.jsx';

const SAY = { waiting: 'Waiting for an answer', accepted: 'Accepted', rejected: 'Turned down', done: 'Finished' };

export function StudentHome() {
  const st = useStore(), me = person(st, st.me), mine = st.requests.filter(r => r.student === st.me), next = booked(mine)[0], did = st.practice.filter(p => p.student === st.me);
  return <main className="page">
    <h1>Hello, {first(me)}</h1>
    {next ? <section className="lead" style={{ '--seat': sector(next.sector).color }}><Chair id={next.sector} /><div><h2>{sector(next.sector).name} with {person(st, next.mentor).name}</h2><p>{when(next.at)}</p><button className="btn" onClick={() => go('session/' + next.id)}>Open the session</button></div></section>
      : <section className="lead"><Chair id="hr" /><div><h2>No session booked</h2><p>Pick a mentor and suggest a time.</p><button className="btn" onClick={() => go('student/mentors')}>Find a mentor</button></div></section>}
    <h2 className="sub">Practise on your own</h2>
    <ul className="shelf">{SECTORS.map(s => { const q = did.filter(p => p.sector === s.id && p.kind === 'quiz'), best = Math.max(...q.map(p => p.right)); return <li key={s.id} style={{ '--seat': s.color }}>
      <Chair id={s.id} /><b>{s.name}</b><span>{q.length ? `Best quiz: ${best} of ${q[0].n}` : did.some(p => p.sector === s.id) ? 'Interview done' : 'Not tried yet'}</span>
      <div><button onClick={() => go('practice/' + s.id)} aria-label={`${s.name} interview`}>Interview</button><button onClick={() => go('quiz/' + s.id)} aria-label={`${s.name} quiz`}>Quiz</button></div></li>; })}</ul>
  </main>;
}

export function Mentors() {
  const st = useStore(), [sec, setSec] = useState(''), [who, setWho] = useState(null), dlg = useRef(), [note, setNote] = useState(''), [want, setWant] = useState(tomorrow);
  const list = st.people.filter(p => p.role === 'mentor' && (!sec || p.sector === sec));
  const busy = m => st.requests.find(r => r.student === st.me && r.mentor === m.id && ['waiting', 'accepted'].includes(r.status));
  return <main className="page">
    <h1>Mentors</h1><SectorPick all value={sec} onChange={setSec} />
    {list.length ? <ul className="people">{list.map(m => { const b = busy(m); return <li key={m.id} style={{ '--seat': sector(m.sector).color }}><Chair id={m.sector} /><div><b>{m.name}</b><span>{sector(m.sector).name}</span><p>{m.about}</p>
      {b ? <button className="btn soft" onClick={() => go('student/sessions')}>{b.status === 'waiting' ? 'Request sent' : 'Session booked'}</button> : <button className="btn" onClick={() => { setWho(m); setNote(''); setWant(tomorrow()); dlg.current.showModal(); }}>Ask for a session</button>}</div></li>; })}</ul>
      : <Empty>No mentor in this sector yet. Try the AI interviewer.</Empty>}
    <dialog ref={dlg} aria-labelledby="ask-h" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>{who && <form className="form" onSubmit={e => { e.preventDefault(); act.ask(who, note.trim(), +new Date(want)); dlg.current.close(); go('student/sessions'); }}>
      <h2 id="ask-h">Ask {who.name}</h2>
      <label>When suits you?<input type="datetime-local" required min={local(Date.now())} value={want} onChange={e => setWant(e.target.value)} /></label>
      <label>What do you want to work on?<textarea required rows={3} maxLength={200} value={note} onChange={e => setNote(e.target.value)} /></label>
      <div className="acts"><button className="btn">Send request</button><button type="button" className="btn soft" onClick={() => dlg.current.close()}>Cancel</button></div></form>}</dialog>
  </main>;
}

export function StudentSessions() {
  const st = useStore(), list = st.requests.filter(r => r.student === st.me);
  return <main className="page"><h1>Sessions</h1>
    {list.length ? <ul className="rows">{list.map(r => <li key={r.id}><Chair id={r.sector} /><div className="grow"><b>{person(st, r.mentor).name}</b><span>{sector(r.sector).name}, {r.at ? when(r.at) : `you asked for ${when(r.want)}`}</span></div><span className={'tag ' + r.status}>{SAY[r.status]}</span>
      {['accepted', 'done'].includes(r.status) && <button className="btn soft" onClick={() => go('session/' + r.id)}>{r.status === 'done' ? 'Read it' : 'Open'}</button>}</li>)}</ul>
      : <Empty>No sessions yet. <button onClick={() => go('student/mentors')}>Find a mentor</button></Empty>}</main>;
}

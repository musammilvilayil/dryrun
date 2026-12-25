import { useState } from 'react';
import { sector } from '../data/data.js';
import { act, booked, person, useStore } from '../data/store.js';
import { local, when } from '../lib/format.js';
import { go } from '../lib/router.js';
import { Empty } from '../components/ui.jsx';

function Slot({ r, label, onDone }) {
  const [t, set] = useState(local(r.at || r.want));
  return <form className="slot" onSubmit={e => { e.preventDefault(); act.accept(r, +new Date(t)); onDone?.(); }}><input aria-label="Session time" type="datetime-local" required value={t} onChange={e => set(e.target.value)} /><button className="btn">{label}</button></form>;
}
export function MentorHome() {
  const st = useStore(), mine = st.requests.filter(r => r.mentor === st.me), wait = mine.filter(r => r.status === 'waiting'), plan = booked(mine), [move, setMove] = useState('');
  return <main className="page">
    <h1>{wait.length ? `${wait.length} ${wait.length === 1 ? 'student is' : 'students are'} asking for you` : 'No one is waiting'}</h1>
    {wait.map(r => <section className="ask" key={r.id}><div><h2>{person(st, r.student).name}</h2><p>“{r.note}”</p><span>Asked for {when(r.want)}</span></div><div><Slot r={r} label="Accept" /><button className="btn soft" onClick={() => act.reject(r)}>Turn down</button></div></section>)}
    <h2 className="sub">Your schedule</h2>
    {plan.length ? <ul className="rows">{plan.map(r => <li key={r.id}><time>{when(r.at)}</time><div className="grow"><b>{person(st, r.student).name}</b><span>{r.note}</span></div>
      {move === r.id ? <Slot r={r} label="Save time" onDone={() => setMove('')} /> : <><button className="btn soft" onClick={() => setMove(r.id)}>Change time</button><button className="btn" onClick={() => go('session/' + r.id)}>Open</button></>}</li>)}</ul> : <Empty>Accepted sessions show up here.</Empty>}
  </main>;
}
export function MentorStudents() {
  const st = useStore(), mine = st.requests.filter(r => r.mentor === st.me && ['accepted', 'done'].includes(r.status)), ids = [...new Set(mine.map(r => r.student))];
  return <main className="page"><h1>Your students</h1>
    {ids.length ? <ul className="rows">{ids.map(i => { const rs = mine.filter(r => r.student === i), qs = st.practice.filter(p => p.student === i && p.kind === 'quiz'); return <li key={i}><div className="grow"><b>{person(st, i).name}</b><span>{rs.length} {rs.length === 1 ? 'session' : 'sessions'}, {rs.filter(r => r.status === 'done').length} finished</span></div><span>{qs.length ? `Last quiz: ${sector(qs[0].sector).name}, ${qs[0].right} of ${qs[0].n}` : 'No quiz yet'}</span><button className="btn soft" onClick={() => go('session/' + rs[0].id)}>Open chat</button></li>; })}</ul> : <Empty>Students you accept show up here.</Empty>}</main>;
}

import { useRef, useState } from 'react';
import { sector } from '../data/data.js';
import { act, useStore } from '../data/store.js';
import { ago, when } from '../lib/format.js';
import { go } from '../lib/router.js';
import { Chair, Empty, PersonForm } from '../components/ui.jsx';

export function AdminHome() {
  const st = useStore();
  return <main className="page"><h1>{st.signups.length ? `${st.signups.length} waiting to join` : 'Everyone is in'}</h1>
    {st.signups.map(u => <section className="ask" key={u.id}><div><h2>{u.name}</h2><p>{u.role === 'mentor' ? `Mentor, ${sector(u.sector).name}. ${u.about}` : 'Student'}</p><span>{u.email}, {ago(u.t)}</span></div><div><button className="btn" onClick={() => act.decide(u.id, true)}>Approve</button><button className="btn soft" onClick={() => act.decide(u.id, false)}>Reject</button></div></section>)}
    {!st.signups.length && <Empty>New signups show up here for approval.</Empty>}
    <h2 className="sub">Latest activity</h2><Log list={st.log.slice(0, 6)} /><button className="btn soft" onClick={() => go('admin/log')}>See the full log</button></main>;
}
const Log = ({ list }) => <ul className="feed">{list.map((l, i) => <li key={l.t + '-' + i}><span><b>{l.who}</b> {l.what}</span><time title={when(l.t)}>{ago(l.t)}</time></li>)}</ul>;
export function AdminLog() {
  const st = useStore(), [q, setQ] = useState(''), list = st.log.filter(l => (l.who + ' ' + l.what).toLowerCase().includes(q.toLowerCase()));
  return <main className="page"><h1>Activity</h1><input className="find" type="search" aria-label="Search the log" placeholder="Search a name or action" value={q} onChange={e => setQ(e.target.value)} />{list.length ? <Log list={list} /> : <Empty>Nothing matches “{q}”.</Empty>}</main>;
}
export function AdminPeople() {
  const st = useStore(), [role, setRole] = useState('student'), dlg = useRef(), [gone, setGone] = useState(''), list = st.people.filter(p => p.role === role);
  return <main className="page"><div className="split"><h1>Accounts</h1><button className="btn" onClick={() => dlg.current.showModal()}>Add an account</button></div>
    <div className="two" role="group" aria-label="Account type">{['student', 'mentor'].map(r => <button key={r} aria-pressed={role === r} onClick={() => setRole(r)}>{r === 'student' ? 'Students' : 'Mentors'} {st.people.filter(p => p.role === r).length}</button>)}</div>
    {list.length ? <ul className="rows">{list.map(p => <li key={p.id}>{p.sector && <Chair id={p.sector} />}<div className="grow"><b>{p.name}</b><span>{p.email}{p.sector ? `, ${sector(p.sector).name}` : ''}</span></div>
      {gone === p.id ? <><span>Removes their sessions too.</span><button className="btn stop" onClick={() => { act.removePerson(p.id); setGone(''); }}>Remove</button><button className="btn soft" onClick={() => setGone('')}>Keep</button></> : <button className="btn soft" onClick={() => setGone(p.id)}>Remove</button>}</li>)}</ul> : <Empty>No accounts here.</Empty>}
    <dialog ref={dlg} aria-labelledby="add-h"><h2 id="add-h">Add an account</h2><PersonForm button="Add account" onSave={f => { const bad = act.addPerson(f); if (!bad) { dlg.current.close(); setRole(f.role); } return bad; }} /><button className="btn soft wide" onClick={() => dlg.current.close()}>Cancel</button></dialog></main>;
}

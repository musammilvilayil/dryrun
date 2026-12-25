import { useEffect, useRef, useState } from 'react';
import { review, sector, SECTORS } from '../data/data.js';
import { act, person, useStore } from '../data/store.js';
import { when } from '../lib/format.js';
import { go } from '../lib/router.js';
import { Chair, Empty, Notes } from '../components/ui.jsx';

const Switch = ({ id, kind }) => <label className="switch"><span>Sector</span><select value={id} onChange={e => go(`${kind}/${e.target.value}`)}>{SECTORS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>;

export function Interview({ id }) {
  const s = sector(id), [done, setDone] = useState([]), [text, setText] = useState(''), [wait, setWait] = useState(false), end = useRef(), box = useRef();
  const over = done.length === s.chat.length && !wait;
  useEffect(() => { if (done.length) end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [done, wait]);
  const timer = useRef(); useEffect(() => () => clearTimeout(timer.current), []);
  function send(e) {
    e.preventDefault(); if (!text.trim() || wait) return;
    const all = [...done, { text: text.trim(), n: review(text, s.chat[done.length], id) }];
    setDone(all); setText(''); setWait(true);
    timer.current = setTimeout(() => { setWait(false); box.current?.focus({ preventScroll: true }); }, 900);
    if (all.length === s.chat.length) act.practised({ sector: id, kind: 'chat', n: all.length }, `finished a practice ${s.name} interview`);
  }
  return <main className="room">
    <aside><Chair id={id} /><h1>{s.name} interview</h1><p>{s.line}</p><Switch id={id} kind="practice" />
      <p className="small">Demo interviewer: set questions and simple checks. Gemini or Claude will take this chair later.</p></aside>
    <section className="thread" aria-label="Interview">
      <div className="log" aria-live="polite">
        {done.map((d, i) => <div key={i} className="turn"><p className="them">{s.chat[i].q}</p><p className="mine">{d.text}</p>{(i < done.length - 1 || !wait) && <Notes n={d.n} />}</div>)}
        {wait ? <p className="them dots" aria-label="Interviewer is reading"><i /><i /><i /></p> : !over && <p className="them now">{s.chat[done.length].q}</p>}
        {over && <div className="over"><h2>That is the interview.</h2><p>You covered {done.reduce((a, d) => a + d.n.hit.length, 0)} of {s.chat.reduce((a, c) => a + c.keys.length, 0)} points across {done.length} answers. Read your notes above, then try once more without looking.</p>
          <div className="acts"><button className="btn" onClick={() => setDone([])}>Try again</button><button className="btn soft" onClick={() => go('quiz/' + id)}>Take the {s.name} quiz</button></div></div>}
        <div ref={end} />
      </div>
      {!over && <form className="say" onSubmit={send}><textarea ref={box} rows={3} aria-label="Your answer" placeholder="Answer as you would say it" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(e); }} />
        <div><span>Question {Math.min(done.length + 1, s.chat.length)} of {s.chat.length}</span><button className="btn" disabled={!text.trim() || wait}>Send answer</button></div></form>}
    </section>
  </main>;
}

export function Quiz({ id }) {
  const s = sector(id), [i, setI] = useState(0), [picks, setPicks] = useState([]), got = picks[i], over = i === s.mcq.length;
  const right = picks.filter((p, k) => p === s.mcq[k][2]).length, next = useRef();
  useEffect(() => { if (got !== undefined) next.current?.focus({ preventScroll: true }); }, [got]);
  function choose(k) {
    const all = [...picks]; all[i] = k; setPicks(all);
    if (i === s.mcq.length - 1) { const n = all.filter((p, j) => p === s.mcq[j][2]).length; act.practised({ sector: id, kind: 'quiz', right: n, n: s.mcq.length }, `finished the ${s.name} quiz, ${n} of ${s.mcq.length}`); }
  }
  const [q, opts, ok, why] = s.mcq[Math.min(i, s.mcq.length - 1)];
  return <main className="room">
    <aside><Chair id={id} /><h1>{s.name} quiz</h1><p>{s.line}</p><Switch id={id} kind="quiz" />
      <div className="pips" role="img" aria-label={`${picks.length} of ${s.mcq.length} answered`}>{s.mcq.map((m, k) => <i key={k} className={picks[k] === undefined ? '' : picks[k] === m[2] ? 'yes' : 'no'} />)}</div></aside>
    {over ? <section className="thread over"><h2>{right} of {s.mcq.length} right</h2>
      <ol className="recap">{s.mcq.map((m, k) => <li key={k}><b>{m[0]}</b><p>{m[1][m[2]]}{picks[k] !== m[2] && <>. You chose {m[1][picks[k]]}</>}</p><p>{m[3]}</p></li>)}</ol>
      <div className="acts"><button className="btn" onClick={() => { setPicks([]); setI(0); }}>Try again</button><button className="btn soft" onClick={() => go('practice/' + id)}>Practise the interview</button></div></section>
      : <section className="thread quizbox"><p className="count">Question {i + 1} of {s.mcq.length}</p><h2>{q}</h2>
        <div className="opts">{opts.map((o, k) => <button key={o} disabled={got !== undefined} className={got === undefined ? '' : k === ok ? 'yes' : k === got ? 'no' : 'dim'} onClick={() => choose(k)}>{o}{got !== undefined && k === ok && <em>Right answer</em>}{got === k && k !== ok && <em>Your choice</em>}</button>)}</div>
        <div className="why" aria-live="polite">{got !== undefined && <><p>{why}</p><button ref={next} className="btn" onClick={() => setI(i + 1)}>{i === s.mcq.length - 1 ? 'See result' : 'Next question'}</button></>}</div></section>}
  </main>;
}

export function Session({ rid }) {
  const st = useStore(), r = st.requests.find(x => x.id === rid), me = person(st, st.me), [text, setText] = useState(''), end = useRef();
  const msgs = st.chats[rid] || [];
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [msgs.length]);
  if (!r || ![r.student, r.mentor].includes(st.me)) return <main className="page"><Empty>This session isn’t in your account.</Empty></main>;
  const mentor = st.me === r.mentor, other = person(st, mentor ? r.student : r.mentor), s = sector(r.sector), open = r.status === 'accepted';
  const sent = msgs.filter(m => m.quiz).length;
  return <main className="room">
    <aside><Chair id={r.sector} /><h1>{other.name}</h1><p>{s.name} session{r.at ? `, ${when(r.at)}` : ''}</p>{r.note && <p className="small">“{r.note}”</p>}
      {mentor && open && <div className="acts col"><button className="btn soft" disabled={sent >= s.mcq.length} onClick={() => act.sendQuiz(rid, r.sector, sent)}>Send a quiz question</button><button className="btn soft" onClick={() => act.finish(r)}>Finish session</button></div>}</aside>
    <section className="thread" aria-label="Session chat">
      <div className="log" aria-live="polite">
        {!msgs.length && <Empty>{open ? 'No messages yet. Say hello.' : 'The chat opens once the mentor accepts.'}</Empty>}
        {msgs.map((m, i) => { const mine = m.by === st.me; if (!m.quiz) return <p key={i} className={mine ? 'mine' : 'them'}>{m.text}</p>;
          const [q, o, ok] = sector(m.quiz[0]).mcq[m.quiz[1]]; return <div key={i} className={'inquiz ' + (mine ? 'mine' : 'them')}><b>{q}</b><div className="opts">{o.map((x, k) => <button key={x} disabled={mentor || m.pick !== undefined || !open} className={m.pick === undefined ? '' : k === ok ? 'yes' : k === m.pick ? 'no' : 'dim'} onClick={() => act.pickQuiz(rid, i, k)}>{x}{m.pick === k && <em>{mentor ? 'Student’s choice' : 'Your choice'}</em>}</button>)}</div></div>; })}
        <div ref={end} />
      </div>
      {open ? <form className="say" onSubmit={e => { e.preventDefault(); if (text.trim()) { act.say(rid, text.trim()); setText(''); } }}><textarea rows={2} aria-label="Message" placeholder={`Message ${other.name.split(' ')[0]}`} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form.requestSubmit(); } }} /><div><span>You are {me.name}</span><button className="btn" disabled={!text.trim()}>Send</button></div></form>
        : <p className="closed">{r.status === 'done' ? 'This session is finished.' : r.status === 'rejected' ? 'This request was turned down.' : 'Waiting for the mentor.'}</p>}
    </section>
  </main>;
}

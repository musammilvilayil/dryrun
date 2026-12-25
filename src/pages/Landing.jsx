import { useEffect, useRef, useState } from 'react';
import { review, SECTORS } from '../data/data.js';
import { act, useStore } from '../data/store.js';
import { go } from '../lib/router.js';
import { Chair, Notes } from '../components/ui.jsx';

export default function Landing({ pick, setPick }) {
  const s = SECTORS[pick], canvas = useRef(), ctl = useRef(), latest = useRef(pick), [flat, setFlat] = useState(false);
  const people = useStore().people;
  useEffect(() => {
    let dead = false;
    import('../lib/chairs.js').then(m => { if (dead) return; ctl.current = m.row(canvas.current, latest.current, setPick); }).catch(() => setFlat(true));
    return () => { dead = true; ctl.current?.stop(); };
  }, [setPick]);
  useEffect(() => { latest.current = pick; ctl.current?.pick(pick); }, [pick]);
  const keys = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (pick + d + 8) % 8; setPick(n); e.currentTarget.children[n].focus(); };

  const [text, setText] = useState('My name is Anu and I am a hard worker.'), [note, setNote] = useState(null);
  const q = SECTORS[0].chat[0], mentors = people.filter(p => p.role === 'mentor').slice(0, 8);

  return <main className="land">
    <section className="hero">
      <div className="hero-top">
        <h1>Take a seat.</h1>
        <div><p>Practise the interview before the real one. Pick a chair, type your answers, and see what to fix.</p>
          <div className="acts"><button className="btn" onClick={() => go('practice/' + s.id)}>Start the {s.name} interview</button><button className="btn soft" onClick={() => go('quiz/' + s.id)}>Take the quiz</button></div></div>
      </div>
      <canvas ref={canvas} aria-hidden="true" hidden={flat} />
      <div className="seats" role="radiogroup" aria-label="Interview sector" onKeyDown={keys}>
        {SECTORS.map((x, i) => <button key={x.id} role="radio" aria-checked={i === pick} tabIndex={i === pick ? 0 : -1} style={{ '--seat': x.color }} onClick={() => setPick(i)}>{x.name}</button>)}
      </div>
    </section>

    <section className="try">
      <div className="try-q"><h2>{q.q}</h2><p>Every interview starts here. Fix this answer, then check it.</p></div>
      <form className="try-a" onSubmit={e => { e.preventDefault(); setNote(review(text, q, 'hr')); }}>
        <textarea aria-label="Your answer" value={text} onChange={e => setText(e.target.value)} rows={5} />
        <div className="try-foot"><span>{text.trim().split(/\s+/).filter(Boolean).length} words</span><button className="btn">Check my answer</button></div>
        <div aria-live="polite">{note && <Notes n={note} />}</div>
      </form>
    </section>

    <section className="ways">
      <button className="way talk" onClick={() => go('practice/' + s.id)}><Chair id={s.id} /><span><b>Talk to the AI interviewer</b><em>Four questions, notes after each answer. Any hour.</em></span></button>
      <button className="way quiz" onClick={() => go('quiz/' + s.id)}><span><b>Take a quick quiz</b><em>{s.mcq[0][0]}</em></span><ul aria-hidden="true">{s.mcq[0][1].map(o => <li key={o}>{o}</li>)}</ul></button>
      <button className="way meet" onClick={() => go('student/mentors')}><span><b>Sit with a mentor</b><em>Ask for a time. They accept, you both join the chat.</em></span><div className="faces">{mentors.slice(0, 4).map(m => <Chair key={m.id} id={m.sector} />)}</div></button>
    </section>

    <section className="folk">
      <h2>Someone who has sat on the other side</h2>
      <ul>{mentors.map(m => <li key={m.id}><Chair id={m.sector} /><b>{m.name}</b><span>{SECTORS.find(x => x.id === m.sector).name}</span><p>{m.about}</p></li>)}</ul>
      <div className="folk-foot"><p>Sample mentors, for this demo.</p><button className="btn" onClick={() => go('student/mentors')}>Ask for a session</button></div>
    </section>

    <section className="roles">
      <h2>Walk through it as</h2>
      {[['student@demo.test', 'A student', 'Practise, take quizzes, ask a mentor for a time.'], ['mentor@demo.test', 'A mentor', 'Accept requests, set the time, run the interview.'], ['admin@demo.test', 'The admin', 'Approve signups, manage accounts, read the log.']].map(([e, t, d]) =>
        <button key={e} onClick={() => go(act.signIn(e).role || 'login')}><b>{t}</b><span>{d}</span></button>)}
    </section>

    <section className="state">
      <div><h3>Working in this demo</h3><p>All three dashboards, requests and scheduling, the mentor chat, 32 quiz questions, 32 interview questions, signup approval and the activity log. Data stays in this browser.</p></div>
      <div><h3>Next to build</h3><p>The Python backend, SQLite, passwords, and the Gemini or Claude connection. Today the AI interviewer uses set questions and simple checks.</p></div>
    </section>
    <footer><b>Dryrun</b><span>BCA Honours project by Aiswarya A.S, Mahatma Gandhi University.</span></footer>
  </main>;
}

import { useState } from 'react';
import { act } from '../data/store.js';
import { go } from '../lib/router.js';
import { Chair, PersonForm } from '../components/ui.jsx';

export function Login() {
  const [email, setEmail] = useState(''), [err, setErr] = useState('');
  const enter = e => { const r = act.signIn(e); if (r.error) setErr(r.error); else go(r.role); };
  return <main className="gate"><Chair id="technical" /><section><h1>Sign in</h1>
    <form className="form" onSubmit={e => { e.preventDefault(); enter(email); }}><label>Email<input type="email" required autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); setErr(''); }} /></label>{err && <p className="err" role="alert">{err}</p>}<button className="btn">Sign in</button></form>
    <p>Or open a demo account</p><div className="acts">{['student', 'mentor', 'admin'].map(r => <button key={r} className="btn soft" onClick={() => enter(r + '@demo.test')}>{r[0].toUpperCase() + r.slice(1)}</button>)}</div>
    <p className="small">Passwords arrive with the backend. New here? <a href="#/join">Create an account</a></p></section></main>;
}
export function Join() {
  const [ok, setOk] = useState('');
  return <main className="gate"><Chair id="behavioural" /><section>{ok ? <><h1>Almost there</h1><p>Your account needs an admin’s approval. After that, sign in with {ok}.</p><div className="acts"><button className="btn" onClick={() => go('login')}>Go to sign in</button></div></>
    : <><h1>Create an account</h1><PersonForm button="Ask to join" onSave={f => { const bad = act.signUp(f); if (!bad) setOk(f.email); return bad; }} /><p className="small">Already have one? <a href="#/login">Sign in</a></p></>}</section></main>;
}

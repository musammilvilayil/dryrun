import { act } from '../data/store.js';
import { go } from '../lib/router.js';

export const TABS = {
  student: [['student', 'Home'], ['student/mentors', 'Mentors'], ['student/sessions', 'Sessions']],
  mentor: [['mentor', 'Requests'], ['mentor/students', 'Students']],
  admin: [['admin', 'Signups'], ['admin/people', 'Accounts'], ['admin/log', 'Activity']],
};

const DEMO = [['student@demo.test', 'Student'], ['mentor@demo.test', 'Mentor'], ['admin@demo.test', 'Admin']];

/* me: the signed in person or null. at: the page that is open. */
export function Header({ me, at }) {
  const practice = at.startsWith('practice');
  return <header><a className="brand" href="#/">Dryrun</a>
      <nav aria-label="Main">{me ? TABS[me.role].map(([h, t]) => <a key={h} href={'#/' + h} aria-current={at === h ? 'page' : undefined}>{t}</a>) : <a href="#/practice/hr" aria-current={practice ? 'page' : undefined}>Practise</a>}</nav>
      <div className="who">{me ? <><label className="as"><span>Demo view</span><select aria-label="Switch demo account" value={DEMO.some(d => d[0] === me.email) ? me.email : ''} onChange={e => go(act.signIn(e.target.value).role || 'login')}><option value="" hidden>{me.name}</option>{DEMO.map(([email, t]) => <option key={email} value={email}>{t}</option>)}</select></label><button onClick={() => { act.signOut(); go(''); }}>Sign out</button></> : <a className="in" href="#/login">Sign in</a>}</div></header>;
}

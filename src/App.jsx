import { useEffect, useState } from 'react';
import { SECTORS, sector } from './data/data.js';
import { person, useStore } from './data/store.js';
import { go, read } from './lib/router.js';
import { Header, TABS } from './components/Shell.jsx';
import Landing from './pages/Landing.jsx';
import { Interview, Quiz, Session } from './pages/Practice.jsx';
import { Mentors, StudentHome, StudentSessions } from './pages/Student.jsx';
import { MentorHome, MentorStudents } from './pages/Mentor.jsx';
import { AdminHome, AdminLog, AdminPeople } from './pages/Admin.jsx';
import { Join, Login } from './pages/Account.jsx';

const PAGES = { login: Login, join: Join, student: StudentHome, 'student/mentors': Mentors, 'student/sessions': StudentSessions, mentor: MentorHome, 'mentor/students': MentorStudents, admin: AdminHome, 'admin/people': AdminPeople, 'admin/log': AdminLog };

export default function App() {
  const st = useStore(), [path, setPath] = useState(read), [pick, setPick] = useState(0);
  useEffect(() => { const f = () => { setPath(read()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const me = st.me && st.people.some(p => p.id === st.me) ? person(st, st.me) : null, [a, b] = path.split('/');
  /* Pages of a role need that role. Others go to their own first page, or to the sign in page. */
  const need = TABS[a] ? a : a === 'session' ? 'any' : null;
  let at = path;
  if (need && !me) at = 'login'; else if (need && need !== 'any' && me.role !== need) at = me.role;
  useEffect(() => { if (at !== path) go(at); }, [at, path]);
  const sec = a === 'practice' || a === 'quiz' ? sector(b) : a === 'session' ? sector(st.requests.find(r => r.id === b)?.sector) : !path ? SECTORS[pick] : null;
  const Page = PAGES[at];
  return <div className="app" style={{ '--seat': sec?.color || '#7d8799' }} data-home={!at || undefined}>
    <Header me={me} at={at} />
    {!at ? <Landing pick={pick} setPick={setPick} /> : a === 'practice' ? <Interview key={sec.id} id={sec.id} /> : a === 'quiz' ? <Quiz key={sec.id} id={sec.id} /> : at !== 'login' && a === 'session' ? <Session key={b} rid={b} /> : Page ? <Page key={at} /> : <main className="page"><h1>Page not found</h1><a href="#/">Back to the start</a></main>}
  </div>;
}

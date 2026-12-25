import { useSyncExternalStore } from 'react';
/* Demo data lives in this browser. The Flask + SQLite backend replaces this file. */
const KEY = 'dryrun-1', H = 36e5, D = 24 * H;
const at = (days, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return +d; };
const seed = () => ({
  me: null,
  people: [
    { id: 's1', name: 'Anu Joseph', email: 'student@demo.test', role: 'student' },
    { id: 's2', name: 'Rahul Menon', email: 'rahul@demo.test', role: 'student' },
    { id: 's3', name: 'Fathima Noor', email: 'fathima@demo.test', role: 'student' },
    { id: 'm1', name: 'Deepa Varghese', email: 'mentor@demo.test', role: 'mentor', sector: 'hr', about: 'Runs campus hiring. Asks short questions and waits.' },
    { id: 'm2', name: 'Arjun Nair', email: 'arjun@demo.test', role: 'mentor', sector: 'coding', about: 'Backend engineer. Wants to hear you think.' },
    { id: 'm3', name: 'Sneha Pillai', email: 'sneha@demo.test', role: 'mentor', sector: 'technical', about: 'Teaches databases and networks.' },
    { id: 'm4', name: 'Imran Ali', email: 'imran@demo.test', role: 'mentor', sector: 'aptitude', about: 'Sets timed papers. Strong on shortcuts.' },
    { id: 'm5', name: 'Leena Thomas', email: 'leena@demo.test', role: 'mentor', sector: 'behavioural', about: 'Helps you find the story you forgot.' },
    { id: 'm6', name: 'Vivek Rao', email: 'vivek@demo.test', role: 'mentor', sector: 'finance', about: 'Worked in branch banking and audit.' },
    { id: 'm7', name: 'Meera Das', email: 'meera@demo.test', role: 'mentor', sector: 'marketing', about: 'Launches small food brands.' },
    { id: 'm8', name: 'Joel Mathew', email: 'joel@demo.test', role: 'mentor', sector: 'data', about: 'Data analyst. Will ask you to explain a chart.' },
    { id: 'a1', name: 'Admin', email: 'admin@demo.test', role: 'admin' },
  ],
  signups: [
    { id: 'u1', name: 'Nikhil Babu', email: 'nikhil@demo.test', role: 'student', t: Date.now() - 5 * H },
    { id: 'u2', name: 'Sara George', email: 'sara@demo.test', role: 'mentor', sector: 'hr', about: 'Recruiter for retail stores.', t: Date.now() - 20 * H },
  ],
  requests: [
    { id: 'r1', student: 's2', mentor: 'm1', sector: 'hr', note: 'First campus interview next week. I freeze on salary questions.', want: at(2, 17), status: 'waiting' },
    { id: 'r2', student: 's3', mentor: 'm1', sector: 'hr', note: 'I want to practise my introduction.', want: at(1, 18, 30), at: at(1, 18, 30), status: 'accepted' },
    { id: 'r3', student: 's1', mentor: 'm2', sector: 'coding', note: 'Arrays and strings, please.', want: at(1, 16), at: at(1, 16), status: 'accepted' },
  ],
  chats: { r3: [{ by: 'm2', text: 'Hi Anu. We will start with one string question. Talk while you think.', t: Date.now() - 2 * H }] },
  practice: [],
  log: [
    { t: Date.now() - 2 * H, who: 'Arjun Nair', what: 'accepted a session with Anu Joseph' },
    { t: Date.now() - 5 * H, who: 'Nikhil Babu', what: 'asked to join as a student' },
    { t: Date.now() - 20 * H, who: 'Sara George', what: 'asked to join as a mentor' },
    { t: Date.now() - D, who: 'Fathima Noor', what: 'finished an HR quiz, 3 of 4' },
  ],
});
let state;
try { state = JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
if (!state?.people) state = seed();
const subs = new Set();
const commit = next => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep in memory */ } subs.forEach(f => f()); };
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { state = JSON.parse(e.newValue); subs.forEach(f => f()); } });
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => state);
const id = () => Math.random().toString(36).slice(2, 9);
export const person = (s, pid) => s.people.find(p => p.id === pid) || { name: 'Removed account', role: 'student' };
const put = (patch, what, who = person(state, state.me).name) => commit({ ...state, ...patch, log: what ? [{ t: Date.now(), who, what }, ...state.log].slice(0, 200) : state.log });
const editReq = (rid, patch) => state.requests.map(r => r.id === rid ? { ...r, ...patch } : r);

export const act = {
  reset: () => commit(seed()),
  signIn(email) {
    const mail = email.trim().toLowerCase(), p = state.people.find(x => x.email === mail);
    if (p) { put({ me: p.id }, 'signed in', p.name); return { role: p.role }; }
    return { error: state.signups.some(x => x.email === mail) ? 'Your account is waiting for an admin to approve it.' : 'No account uses this email.' };
  },
  signOut: () => put({ me: null }, 'signed out'),
  signUp(f) {
    const email = f.email.trim().toLowerCase();
    if ([...state.people, ...state.signups].some(p => p.email === email)) return 'This email is already in use.';
    put({ signups: [{ ...f, email, name: f.name.trim(), id: id(), t: Date.now() }, ...state.signups] }, `asked to join as a ${f.role}`, f.name.trim());
  },
  decide(uid, yes) {
    const u = state.signups.find(x => x.id === uid); if (!u) return;
    const { t: _t, ...p } = u;
    put({ signups: state.signups.filter(x => x.id !== uid), people: yes ? [...state.people, p] : state.people }, `${yes ? 'approved' : 'rejected'} ${u.name}`);
  },
  addPerson(f) {
    const email = f.email.trim().toLowerCase();
    if ([...state.people, ...state.signups].some(p => p.email === email)) return 'This email is already in use.';
    put({ people: [...state.people, { ...f, email, name: f.name.trim(), id: id() }] }, `added ${f.name.trim()} as a ${f.role}`);
  },
  removePerson(pid) {
    put({ people: state.people.filter(p => p.id !== pid), requests: state.requests.filter(r => r.student !== pid && r.mentor !== pid) }, `removed ${person(state, pid).name}`);
  },
  ask: (mentor, note, want) => put({ requests: [{ id: id(), student: state.me, mentor: mentor.id, sector: mentor.sector, note, want, status: 'waiting' }, ...state.requests] }, `asked ${mentor.name} for a session`),
  accept(r, when) { put({ requests: editReq(r.id, { status: 'accepted', at: when }) }, `${r.status === 'accepted' ? 'moved' : 'accepted'} a session with ${person(state, r.student).name}`); },
  reject: r => put({ requests: editReq(r.id, { status: 'rejected' }) }, `rejected a request from ${person(state, r.student).name}`),
  finish: r => put({ requests: editReq(r.id, { status: 'done' }) }, `finished a session with ${person(state, r.student).name}`),
  say: (rid, text) => put({ chats: { ...state.chats, [rid]: [...(state.chats[rid] || []), { by: state.me, text, t: Date.now() }] } }),
  sendQuiz(rid, sec, n) { put({ chats: { ...state.chats, [rid]: [...(state.chats[rid] || []), { by: state.me, quiz: [sec, n], t: Date.now() }] } }); },
  pickQuiz(rid, i, pick) { put({ chats: { ...state.chats, [rid]: state.chats[rid].map((m, k) => k === i ? { ...m, pick } : m) } }); },
  practised: (rec, what) => put({ practice: [{ ...rec, id: id(), student: state.me, t: Date.now() }, ...state.practice].slice(0, 60) }, what, state.me ? undefined : 'Visitor'),
};

/* Accepted sessions, the earliest first. */
export const booked = l => l.filter(r => r.status === 'accepted').sort((a, b) => a.at - b.at);

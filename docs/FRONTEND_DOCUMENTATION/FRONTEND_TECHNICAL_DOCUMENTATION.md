# Introduction

> Summary: What this document covers, the main facts, and how to read it.

## About this document

This document explains the frontend code of **Dryrun**, a site for interview practice with a demo AI interviewer, quizzes and mentor sessions. It is built with React 19, Vite 8 and plain CSS. three.js draws the chairs. Every source file was read for it, and every code block is copied from the source without changes.

## Three facts to know first

> **Dryrun is a React application.** The screens are built from 24 components.

> **There is no backend yet.** The project does not call its own API, use a login token or talk to a database server. Data is kept in the browser with `localStorage`. Chapter 9 shows where a backend will connect.

> **The interviewer is a sample.** It uses set questions and text checks, not an AI model.

Say these facts openly in a project review.

## How to read this document

| If you want to | Read |
| --- | --- |
| Run the project on your computer | Chapter 14 |
| Understand the overall design | Chapters 2 and 3 |
| Learn how a screen or button works | Chapters 4, 5 and 7 |
| Explain the code line by line | Chapter 13 |
| Change or add something | Chapter 15 |
| Prepare for a viva | Chapter 16 |

File paths start with the project folder, for example `dryrun/src/data/store.js`. Line numbers match the source files at the time of writing. If you edit a file, its line numbers will move.

# Frontend Architecture

> Summary: The layers of the project, how data moves, and what replaces a server today.

## What the frontend does

A frontend is the part of an application that runs in the user's browser. In this project it does four jobs:

1. It draws the screens.
2. It listens for clicks and typing.
3. It runs the rules, such as the check of an answer in `review()`.
4. It saves data in the browser, because no server exists yet.

## Languages, frameworks and libraries

|  | Detail |
| --- | --- |
| Languages | JavaScript, JSX, CSS, HTML |
| UI approach | React components |
| Build tool | Vite |
| 3D | three.js |
| Routing | URL hash, own code |
| Saved data | `localStorage` |

## Why Dryrun uses React

Dryrun has three roles, ten signed-in or sign-in screens and shared data such as requests and chats. When a mentor accepts a request, the same record changes on several screens. React suits this for three reasons that can be seen in the code:

- **The screen follows the data.** A component describes what to show for the current data. React then updates the page. For example, `MentorHome` shows "No one is waiting" when its filtered list is empty.
- **Parts can be reused.** `Chair` is used on the landing page, in lists, in the interview room and in the sign-in pages.
- **State stays close to its use.** The text a student types lives inside `Interview`. Shared data lives in `store.js`.

## Overall architecture

```mermaid caption="The frontend today. The dotted box is planned and not built."
flowchart LR
  U([User in a browser])
  subgraph D[Dryrun: React]
    D1[App.jsx: chooses the page] --> D2[pages]
    D2 --> D3[components: shared parts]
    D2 --> D4[store.js: shared state and actions]
    D2 --> D5[data.js: questions and review]
  end
  U --> D1
  D4 <--> L[(localStorage in the browser)]
  D4 -.-> B[/Planned backend/]
  classDef plan stroke-dasharray:5 4,fill:#fff
  class B plan
```

## Layers and their responsibilities

A layer is a group of code with one kind of job. Only layers that exist are listed.

| Layer | Job | Dryrun |
| --- | --- | --- |
| Presentation | Colours, fonts, spacing, responsive rules | `src/styles/style.css` |
| Component or view | Builds what the user sees | Files in `src/pages/` and `src/components/` |
| Routing | Chooses the screen from the URL | `src/App.jsx` and `src/lib/router.js` |
| Event | Turns user actions into function calls | Handlers inside components |
| State | Keeps the current data | `src/data/store.js` and `useState` |
| Rules | Calculations and checks | `review()` in `src/data/data.js` |
| API or service | Calls a server | **Not built** |

## How data moves

The project uses a one-way pattern. An action changes data, and the changed data is then drawn. The screen is never the place where data is stored.

```mermaid caption="Data flow in Dryrun when any shared data changes"
flowchart TB
  A[User clicks or types] --> B[Event handler in a component]
  B --> C[Action in act, store.js]
  C --> D[put and commit make a new state]
  D --> E[(localStorage)]
  D --> F[Subscribers are told]
  F --> G[useStore gives the new state]
  G --> H[React draws the changed parts]
  H --> A
```

| Step | Detail |
| --- | --- |
| 1. User acts | `onClick`, `onSubmit`, `onChange` |
| 2. Data changes | `act.accept(...)` and others |
| 3. Data is saved | `commit()` |
| 4. Screen updates | React redraws |

# Folder Structure

> Summary: Every important folder and file, what it holds, and what depends on it.

## Dryrun

```text caption="dryrun/"
dryrun/
├── index.html            Page shell with <div id="root">
├── package.json          Commands and packages. package-lock.json holds exact versions
├── vite.config.js        Vite settings: React plugin, port 5198
├── setup.bat, start.bat  First start on a new computer, and every later start
├── docs/                 This document and its source
├── public/favicon.svg    Tab icon
└── src/
    ├── main.jsx          Starts React
    ├── App.jsx           Pages and who may open them
    ├── pages/
    │   ├── Landing.jsx   Public first page
    │   ├── Practice.jsx  Interview, Quiz, Session
    │   ├── Student.jsx   Student pages
    │   ├── Mentor.jsx    Mentor pages
    │   ├── Admin.jsx     Admin pages
    │   └── Account.jsx   Sign in and join
    ├── components/
    │   ├── Shell.jsx     Header
    │   └── ui.jsx        Shared components
    ├── data/
    │   ├── data.js       8 sectors, questions, review()
    │   └── store.js      Shared state, saved data, all actions
    ├── lib/
    │   ├── router.js     Reads and changes the page address
    │   ├── format.js     Dates as text
    │   └── chairs.js     3D chairs made with three.js
    └── styles/
        ├── style.css     All styles
        └── fonts/        Funnel Display and Funnel Sans
```

`node_modules/` (installed packages) and `dist/` (the production build) are made by npm. Do not edit them.

## What each file does

| File | What it contains | Why it is needed | Used by |
| --- | --- | --- | --- |
| `index.html` | The empty `<div id="root">`, title, description and icon | The browser opens this file first | The browser |
| `package.json` | Project name, three commands, packages | npm reads it to install and to run | npm and `setup.bat` |
| `package-lock.json` | The exact version of every package | Every computer gets the same versions | npm |
| `vite.config.js` | React plugin and port 5198 | Vite needs to know how to read JSX | Vite |
| `src/main.jsx` | Loads the styles and starts React | Connects `index.html` to `App` | `index.html` |
| `src/App.jsx` | `PAGES`, `App` | Chooses the page and checks the role | `main.jsx` |
| `src/pages/Landing.jsx` | `Landing` | Public first page with the chairs | `App.jsx` |
| `src/pages/Practice.jsx` | `Interview`, `Quiz`, `Session` | Practice and the mentor chat | `App.jsx` |
| `src/pages/Account.jsx` | `Login`, `Join` | Sign in and new accounts | `App.jsx` |
| `src/pages/Student.jsx` | `StudentHome`, `Mentors`, `StudentSessions` | Student dashboard | `App.jsx` |
| `src/pages/Mentor.jsx` | `MentorHome`, `MentorStudents` | Mentor dashboard | `App.jsx` |
| `src/pages/Admin.jsx` | `AdminHome`, `AdminPeople`, `AdminLog` | Admin dashboard | `App.jsx` |
| `src/components/Shell.jsx` | `TABS`, `Header` | Top bar for each role | `App.jsx` |
| `src/components/ui.jsx` | `Chair`, `Empty`, `SectorPick`, `PersonForm`, `Notes` | Parts that many pages share | `Account.jsx`, `Admin.jsx`, `Landing.jsx`, `Mentor.jsx`, `Practice.jsx`, `Student.jsx` |
| `src/data/store.js` | `seed`, `commit`, `useStore`, `person`, `act`, `booked` | All shared data and every change to it | `App.jsx`, `Shell.jsx`, `Account.jsx`, `Admin.jsx`, `Landing.jsx`, `Mentor.jsx`, `Practice.jsx`, `Student.jsx` |
| `src/data/data.js` | `SECTORS`, `sector`, `review` | Questions, quizzes and the answer check | `App.jsx`, `ui.jsx`, `chairs.js`, `Admin.jsx`, `Landing.jsx`, `Mentor.jsx`, `Practice.jsx`, `Student.jsx` |
| `src/lib/router.js` | `read`, `go` | Reads and changes the address | `App.jsx`, `Shell.jsx`, `Account.jsx`, `Admin.jsx`, `Landing.jsx`, `Mentor.jsx`, `Practice.jsx`, `Student.jsx` |
| `src/lib/format.js` | `when`, `ago`, `local`, `tomorrow`, `first` | Same date style everywhere | `Admin.jsx`, `Mentor.jsx`, `Practice.jsx`, `Student.jsx` |
| `src/lib/chairs.js` | `thumbs`, `row` and 3D helpers. Loaded only when needed | Draws the chairs with three.js | `ui.jsx`, `Landing.jsx` |
| `src/styles/style.css` | All styles, fonts and colours | The look of every page | `main.jsx` |

The chairs are drawn by code, so there are no image files.

```mermaid caption="How the Dryrun folders depend on each other. An arrow means imports from."
flowchart TB
  I[index.html] --> M[main.jsx]
  M --> P[App.jsx]
  M --> C[styles]
  P --> G[pages]
  P --> K[components]
  G --> K
  G --> D[data]
  G --> L[lib]
  K --> D
  K --> L
  L -->|chairs.js| T[three]
```

A page may use everything below it. Files in `data` and `lib` never import a page.

# Components and Modules

## React concepts used in Dryrun

| Concept | Simple meaning | Where to see it |
| --- | --- | --- |
| Functional component | A function that returns what to show | Every component. There are no class components |
| JSX | HTML-like code inside JavaScript | Every `.jsx` file |
| Props | Values a parent gives to a child | `<Interview key={sec.id} id={sec.id} />` in `App.jsx` |
| State | Values a component remembers | `useState('')` for the answer text in `Interview` |
| `useState` | Creates one state value and its setter | 14 components, including `App` |
| `useEffect` | Runs code after drawing, such as adding a listener | `App`, `Landing`, `Interview`, `Quiz`, `Session`, `Chair` |
| `useRef` | Keeps a page element or value without redrawing | Dialogs in `Mentors` and `AdminPeople`, canvas in `Landing` |
| `useSyncExternalStore` | Connects React to data kept outside React | `useStore` in `store.js` |
| Conditional rendering | Shows different things for different data | `{err && <p className="err">...}` in `Login` |
| Event handling | Runs a function on a user action | `onSubmit={send}` in `Interview` |
| Reuse | One component in many places | `Chair`, `Empty`, `PersonForm` |
| Child to parent | Parent passes a function, child calls it | `onDone` in `Slot`, `onSave` in `PersonForm` |

> **Not used:** `useContext`, `useNavigate`, `useReducer` and React Router do not appear in this project. `useStore()` does the job of a context, and `go()` does the job of `useNavigate`.

### Props and state in one example

`Interview` receives the sector through a **prop** named `id`. It keeps the answers in **state** named `done`. When `setDone` runs, React draws the component again with the new answer in the list.

### Why key is used on pages

`App` writes `<Interview key={sec.id} id={sec.id} />`. The `key` tells React whether this is the same item as before. When the sector changes, the key changes, so React creates a new `Interview` with empty state. Without it, the HR answers would stay on screen after moving to Coding.

## Component hierarchy

```mermaid caption="Dryrun component hierarchy. App shows one page at a time."
flowchart LR
  App --> Landing
  App --> Interview
  App --> Quiz
  App --> Session
  App --> Student[Student pages]
  App --> Mentor[Mentor pages]
  App --> Admin[Admin pages]
  App --> Gate[Login and Join]
  Landing --> Notes
  Landing --> Chair
  Interview --> Notes
  Interview --> Switch
  Quiz --> Switch
  Student --> S1[StudentHome]
  Student --> S2[Mentors]
  Student --> S3[StudentSessions]
  S2 --> SectorPick
  Mentor --> M1[MentorHome]
  Mentor --> M2[MentorStudents]
  M1 --> Slot
  Admin --> A1[AdminHome]
  Admin --> A2[AdminPeople]
  Admin --> A3[AdminLog]
  A1 --> Log
  A3 --> Log
  A2 --> PersonForm
  Gate --> PersonForm
```

`Chair` and `Empty` are used in many of these pages. The four grouped boxes (Student, Mentor, Admin, Login and Join) are labels in this picture, not components.

## Root component

```spec title="App"
File: `dryrun/src/App.jsx`, lines 15 to 30
Purpose: Reads the URL, checks access and shows the header and one page.
UI elements: `Header`, and the page.
React concepts: `useState`, `useEffect`, conditional rendering, `key`, passing a setter as a prop.
Props: None.
State: `path` (current hash), `pick` (chosen chair on the landing page, 0 to 7).
Own functions: The `hashchange` listener inside `useEffect`.
Imported functions: `useStore`, `person`, `read`, `go`, `sector`.
Communicates with: Gives `me` and `at` to `Header`, `pick` and `setPick` to `Landing`, `id` to `Interview` and `Quiz`, `rid` to `Session`.
On user action: A changed URL hash shows another page.
```

```spec title="Header"
File: `dryrun/src/components/Shell.jsx`, lines 13 to 18
Purpose: The top bar of every page.
UI elements: Brand link, navigation tabs, "Demo view" account switch, Sign out button or Sign in link.
React concepts: Props, conditional rendering, lists with keys.
Props: `me` (the signed in person or null), `at` (the open page).
State: None.
Imported functions: `act.signIn`, `act.signOut`, `go`.
Communicates with: `App`.
On user action: The account switch signs in as another demo user. Sign out clears `me` and returns to the first page.
```

## Public pages

![Landing page. The row of chairs is a live 3D canvas.](images/d-landing.jpg)

```spec title="Landing"
File: `dryrun/src/pages/Landing.jsx`, lines 7 to 67
Purpose: First page. Lets a visitor choose a sector and try one answer.
UI elements: 3D chair canvas, 8 sector buttons, answer form, three large action buttons, mentor list, role buttons, footer.
React concepts: `useRef` for the canvas and the 3D controller, two effects, controlled textarea, list rendering.
Props: `pick` and `setPick` from `App`.
State: `flat` (true if 3D fails to load), `text` (sample answer), `note` (result of the check).
Own functions: `keys(e)` moves between sectors with the arrow keys.
Imported functions: `review`, `useStore`, `act.signIn`, `go`, and `row` from `chairs.js`.
Communicates with: Calls `setPick`, so `App` can change the page colour. Gives `note` to `Notes`.
On user action: Choosing a chair or a sector name calls `setPick`. "Check my answer" runs `review()` and shows `Notes`.
```

```spec title="Notes"
File: `dryrun/src/components/ui.jsx`, lines 32 to 39
Purpose: Shows feedback for one answer.
UI elements: Next step, points covered, points missing, how to approach the question.
React concepts: Props and conditional rendering.
Props: `n`, the object returned by `review()`.
State: None.
Communicates with: Used by `Landing` and `Interview`.
On user action: Nothing. It only displays data.
```

```spec title="Login"
File: `dryrun/src/pages/Account.jsx`, lines 6 to 13
Purpose: Signs in with an email address, or opens a demo account.
UI elements: Email field, Sign in button, three demo account buttons, link to join.
React concepts: Controlled input, conditional error message.
Props: None.
State: `email`, `err`.
Own functions: `enter(e)` signs in, then shows an error or opens the dashboard.
Imported functions: `act.signIn`, `go`.
On user action: Submitting the form or pressing a demo button calls `enter`. Typing again clears the error.
```

```spec title="Join"
File: `dryrun/src/pages/Account.jsx`, lines 14 to 18
Purpose: Sends a request to join as a student or mentor.
UI elements: `PersonForm`, or a confirmation message after sending.
React concepts: Conditional rendering with `ok ? ... : ...`, child to parent callback.
Props: None.
State: `ok` (the email used, empty until the request is sent).
Imported functions: `act.signUp`, `go`.
Communicates with: Passes `onSave` to `PersonForm`. The function returns an error text, or nothing if it worked.
On user action: "Ask to join" adds a signup that an admin must approve.
```

## Practice components

![Interview room after one answer. The feedback comes from review() in data.js.](images/d-interview.jpg)

```spec title="Interview"
File: `dryrun/src/pages/Practice.jsx`, lines 10 to 37
Purpose: Asks the four questions of a sector, one at a time, and gives notes.
UI elements: Sector picture and switch, message list, typing dots, answer box, Send button, end summary.
React concepts: `useState`, `useRef`, `useEffect` for scrolling and for clearing the timer.
Props: `id`, the sector id.
State: `done` (answers with their notes), `text` (current answer), `wait` (true for 0.9 seconds after sending).
Own functions: `send(e)`.
Imported functions: `review`, `sector`, `act.practised`, `go`.
Communicates with: Gives each result to `Notes`. Records the finished interview through `act.practised`.
On user action: Send answer, or Ctrl + Enter, calls `send`. After the fourth answer the summary appears.
```

```spec title="Quiz"
File: `dryrun/src/pages/Practice.jsx`, lines 39 to 58
Purpose: Four multiple choice questions with an explanation for each.
UI elements: Question, four options, explanation, progress marks, final review list.
React concepts: `useState`, `useRef`, `useEffect` to move keyboard focus to the Next button.
Props: `id`, the sector id.
State: `i` (question number), `picks` (chosen options).
Own functions: `choose(k)` stores the choice and saves the score after the last question.
Imported functions: `sector`, `act.practised`, `go`.
On user action: Choosing an option locks the question and shows the right answer. "Try again" clears `picks` and sets `i` to 0.
```

```spec title="Session"
File: `dryrun/src/pages/Practice.jsx`, lines 60 to 81
Purpose: The chat between a student and a mentor.
UI elements: Other person's name, message list, quiz cards, message box, mentor buttons.
React concepts: `useStore`, `useState`, `useRef`, `useEffect`, many conditions based on role and status.
Props: `rid`, the request id from the URL.
State: `text` (message being typed). Messages come from the shared store.
Imported functions: `act.say`, `act.sendQuiz`, `act.pickQuiz`, `act.finish`, `person`, `sector`, `when`.
Communicates with: The student and mentor screens read the same `chats` record in the store.
On user action: Enter sends a message. A mentor can send a quiz question or finish. A student can answer a quiz card once.
```

```spec title="Switch"
File: `dryrun/src/pages/Practice.jsx`, line 8
Purpose: Dropdown to move to another sector.
UI elements: One labelled select.
React concepts: Props and list rendering.
Props: `id` (current sector), `kind` (`practice` or `quiz`).
State: None.
Imported functions: `go`.
On user action: Changing the value opens the new URL, for example `#/quiz/coding`.
```

## Student dashboard

![Student home. The next accepted session is shown first.](images/d-student.jpg)

```spec title="StudentHome"
File: `dryrun/src/pages/Student.jsx`, lines 10 to 21
Purpose: Shows the next session and the eight practice sectors.
UI elements: Greeting, next session panel, sector shelf with Interview and Quiz buttons.
React concepts: Conditional rendering, `map` lists, values worked out from the store.
Props: None.
State: None of its own. It reads the store.
Imported functions: `useStore`, `person`, `sector`, `when`, `go`. It also uses `booked` from `store.js`.
On user action: Buttons open a session, the mentor list, an interview or a quiz.
```

```spec title="Mentors"
File: `dryrun/src/pages/Student.jsx`, lines 23 to 38
Purpose: Lists mentors and sends a session request.
UI elements: Sector filter, mentor cards, dialog with time and note fields.
React concepts: `useState`, `useRef` for the dialog, controlled form.
Props: None.
State: `sec` (filter), `who` (chosen mentor), `note`, `want` (time asked for).
Own functions: `busy(m)` finds a waiting or accepted request with this mentor.
Imported functions: `act.ask`, `go`, `local`, `tomorrow`.
Communicates with: `SectorPick` calls `setSec`.
On user action: "Ask for a session" opens the dialog. "Send request" saves it and opens the Sessions page.
```

```spec title="StudentSessions"
File: `dryrun/src/pages/Student.jsx`, lines 40 to 46
Purpose: Lists all requests made by this student with their status.
UI elements: Rows with mentor, sector, time, status tag and a button.
React concepts: Filtered list and conditional rendering.
Props: None.
State: None of its own.
Imported functions: `useStore`, `person`, `sector`, `when`, `go`.
On user action: "Open" or "Read it" opens the chat page.
```

## Mentor dashboard

![Mentor home. The time field lets the mentor change the time before accepting.](images/d-mentor.jpg)

```spec title="MentorHome"
File: `dryrun/src/pages/Mentor.jsx`, lines 12 to 21
Purpose: Shows waiting requests and the schedule.
UI elements: Request panels, time form, Turn down button, schedule rows.
React concepts: `useState`, conditional rendering, child callback.
Props: None.
State: `move` (id of the session whose time is being changed).
Imported functions: `useStore`, `person`, `when`, `act.reject`, `go`.
Communicates with: Uses `Slot` twice, with a different `label` each time.
On user action: Accept sets the time. "Change time" shows `Slot` in that row.
```

```spec title="Slot"
File: `dryrun/src/pages/Mentor.jsx`, lines 8 to 11
Purpose: Small form that sets a session time.
UI elements: Date and time field, one button.
React concepts: Props, state, child to parent callback.
Props: `r` (the request), `label` (button text), `onDone` (optional function).
State: `t` (chosen time).
Imported functions: `local`, `act.accept`.
On user action: Submitting accepts the request, or moves an accepted one, then calls `onDone`.
```

```spec title="MentorStudents"
File: `dryrun/src/pages/Mentor.jsx`, lines 22 to 26
Purpose: Lists students this mentor has accepted, with their last quiz.
UI elements: Rows and an Open chat button.
React concepts: `Set` to remove repeated students, list rendering.
Props: None.
State: None of its own.
Imported functions: `useStore`, `person`, `sector`, `go`.
On user action: "Open chat" opens the first matching session.
```

## Admin dashboard

![Admin home. New signups wait here for a decision.](images/d-admin.jpg)

```spec title="AdminHome"
File: `dryrun/src/pages/Admin.jsx`, lines 8 to 14
Purpose: Approves or rejects signups and shows recent activity.
UI elements: Signup panels, Approve and Reject buttons, the last six log lines.
React concepts: List and conditional rendering.
Props: None.
State: None of its own.
Imported functions: `useStore`, `act.decide`, `ago`, `sector`, `go`.
Communicates with: Gives six records to `Log`.
On user action: Approve moves the person from `signups` to `people`. Reject removes the signup.
```

```spec title="AdminPeople"
File: `dryrun/src/pages/Admin.jsx`, lines 20 to 27
Purpose: Lists, adds and removes student and mentor accounts.
UI elements: Role switch with counts, account rows, two-step Remove, dialog with `PersonForm`.
React concepts: `useState`, `useRef`, child callback.
Props: None.
State: `role` (list shown), `gone` (id waiting for confirmation).
Imported functions: `useStore`, `act.addPerson`, `act.removePerson`, `sector`.
Communicates with: `PersonForm` calls `onSave`. The function returns an error text when the email is in use.
On user action: Remove first asks to confirm, because it also removes the person's sessions.
```

```spec title="AdminLog"
File: `dryrun/src/pages/Admin.jsx`, lines 16 to 19
Purpose: Searchable activity list.
UI elements: Search box, `Log`, empty message.
React concepts: Controlled input, filtering while drawing.
Props: None.
State: `q` (search text).
Imported functions: `useStore`.
On user action: Every key press filters the list. No button is needed.
```

```spec title="Log"
File: `dryrun/src/pages/Admin.jsx`, line 15
Purpose: Draws log records.
UI elements: Name, action and time.
React concepts: Props and list rendering.
Props: `list`.
State: None.
Imported functions: `ago`, `when`.
Communicates with: Used by `AdminHome` and `AdminLog`.
```

## Shared components

```spec title="Chair"
File: `dryrun/src/components/ui.jsx`, lines 5 to 9
Purpose: Shows the small picture of a sector's chair.
UI elements: A coloured box with an image.
React concepts: `useState`, `useEffect`, loading code only when needed.
Props: `id` (sector), `className`.
State: `src`, the set of eight pictures, or `null` before they are ready.
Imported functions: `sector`, and `thumbs` from `chairs.js`.
Communicates with: All `Chair` components share the `cache` variable, so the pictures are made once.
```

```spec title="Empty"
File: `dryrun/src/components/ui.jsx`, line 10
Purpose: A box for "nothing here yet" messages.
React concepts: The `children` prop.
Props: `children`.
State: None.
```

```spec title="SectorPick"
File: `dryrun/src/components/ui.jsx`, lines 11 to 16
Purpose: A row of sector filter buttons.
UI elements: "All" button if `all` is set, then eight sector buttons.
React concepts: Props, callback, list rendering.
Props: `value`, `onChange`, `all`, `label`.
State: None. The parent keeps the value.
On user action: A button calls `onChange` with the sector id.
```

```spec title="PersonForm"
File: `dryrun/src/components/ui.jsx`, lines 17 to 29
Purpose: One form for both joining and adding an account.
UI elements: Student or Mentor switch, name, email, and for mentors a sector and one line of text.
React concepts: One state object for all fields, conditional fields, child callback.
Props: `onSave` (returns an error text or nothing), `button` (button text).
State: `f` (all fields), `err`.
Own functions: `on(k)` returns a change handler for the field named `k`.
Communicates with: `Join` and `AdminPeople` give it different `onSave` functions.
```

## How components communicate

```mermaid caption="Three ways components share data in Dryrun"
flowchart LR
  subgraph A[1. Parent to child: props]
    A1[App] -->|pick, setPick| A2[Landing]
    A2 -->|n| A3[Notes]
  end
  subgraph B[2. Child to parent: callback]
    B1[AdminPeople] -->|onSave function| B2[PersonForm]
    B2 -->|calls onSave with the form data| B1
  end
  subgraph C[3. Far apart: the store]
    C1[Mentors] -->|act.ask| C2[(store.js)]
    C2 -->|useStore| C3[MentorHome]
    C2 -->|useStore| C4[StudentSessions]
  end
```

# Functions and Their Communication

> Summary: What each important function does, what calls it, and how the calls connect.

## The full chain, today and later

In a finished system, a click travels to a server and back. In this project the chain stops at the browser. The left side of the figure is what the code does now. The right side shows the steps a backend would add.

```mermaid caption="Left: the real chain in Dryrun today. Right: the planned chain, where dotted boxes are not built."
flowchart TB
  a1[User interaction] --> a2[React component] --> a3[Event handler] --> a4[act function in store.js]
  a4 --> a5[commit saves to localStorage] --> a6[State is replaced] --> a7[UI is drawn again]
  b1[User interaction] --> b2[React component] --> b3[Event handler] --> b4[API service function]
  b4 --> b5[Backend endpoint] --> b6[Database operation] --> b7[Response] --> b8[State update and redraw]
  classDef plan stroke-dasharray:5 4,fill:#fff
  class b4,b5,b6,b7 plan
```

| Stage | Simple meaning | Dryrun example |
| --- | --- | --- |
| User interaction | The user does something | A mentor presses Accept |
| React component | The part of the screen that was used | `Slot` in `Mentor.jsx` |
| Event handler | The function linked to that action | `onSubmit` in `Slot` |
| Frontend function | The function that does the work | `act.accept(r, when)` |
| API service | Sends a request to a server | Not built |
| Backend and database | Checks and stores the data | Not built. `localStorage` is used instead |
| State update | The shared data is replaced | `commit(next)` sets `state = next` |
| Redraw | The screen shows the new data | `MentorHome` moves the request into the schedule |

## Dryrun: store functions

File: `dryrun/src/data/store.js`. These functions form the centre of the app.

| Function | Parameters | What it does | Returns | Called by |
| --- | --- | --- | --- | --- |
| `at` | `days, h, m` | Makes a time relative to today, for sample data | Time as a number | `seed` |
| `seed` | None | Builds the sample people, requests, chats and log | A new state object | Start of the file, `act.reset` |
| `commit` | `next` | Replaces the state, saves it, tells every subscriber | Nothing | `put`, `act.reset` |
| `useStore` | None | React hook that gives the current state and redraws on change | The state | `App` and most page components |
| `person` | `s, pid` | Finds a person. Gives "Removed account" if missing | A person object | Page components, `put`, `act` |
| `put` | `patch, what, who` | Joins changes to the state and adds a log line | Nothing | Almost every action |
| `editReq` | `rid, patch` | Copies the request list with one request changed | New list | `accept`, `reject`, `finish` |

### The actions in act

| Action | Parameters | Effect on data | Returns | Triggered from |
| --- | --- | --- | --- | --- |
| `signIn` | `email` | Sets `me` to the person's id | `{ role }` or `{ error }` | `Login`, `Landing`, account switch in `App` |
| `signOut` | None | Sets `me` to `null` | Nothing | `App` |
| `signUp` | `f` (form data) | Adds to `signups` | Error text or nothing | `Join` |
| `decide` | `uid, yes` | Removes the signup. Adds the person if `yes` | Nothing | `AdminHome` |
| `addPerson` | `f` | Adds to `people` | Error text or nothing | `AdminPeople` |
| `removePerson` | `pid` | Removes the person and their requests | Nothing | `AdminPeople` |
| `ask` | `mentor, note, want` | Adds a request with status `waiting` | Nothing | `Mentors` |
| `accept` | `r, when` | Sets status `accepted` and the time | Nothing | `Slot` |
| `reject` | `r` | Sets status `rejected` | Nothing | `MentorHome` |
| `finish` | `r` | Sets status `done` | Nothing | `Session` |
| `say` | `rid, text` | Adds a chat message | Nothing | `Session` |
| `sendQuiz` | `rid, sec, n` | Adds a quiz card to the chat | Nothing | `Session` |
| `pickQuiz` | `rid, i, pick` | Stores the student's choice on that card | Nothing | `Session` |
| `practised` | `rec, what` | Adds a practice result. Keeps the newest 60 | Nothing | `Interview`, `Quiz` |
| `reset` | None | Restores the sample data | Nothing | No button calls it yet |

### How one action works

```js title="dryrun/src/data/store.js, lines 48 to 49" start=48
const put = (patch, what, who = person(state, state.me).name) => commit({ ...state, ...patch, log: what ? [{ t: Date.now(), who, what }, ...state.log].slice(0, 200) : state.log });
const editReq = (rid, patch) => state.requests.map(r => r.id === rid ? { ...r, ...patch } : r);
```

```js title="dryrun/src/data/store.js, lines 78 to 79" start=78
  accept(r, when) { put({ requests: editReq(r.id, { status: 'accepted', at: when }) }, `${r.status === 'accepted' ? 'moved' : 'accepted'} a session with ${person(state, r.student).name}`); },
  reject: r => put({ requests: editReq(r.id, { status: 'rejected' }) }, `rejected a request from ${person(state, r.student).name}`),
```

`accept` calls `editReq` to copy the list with one change. It passes that list to `put`. `put` adds a log line and calls `commit`. The text says "moved" when the request was already accepted, so one function covers two buttons.

```mermaid caption="A mentor accepts a request: the exact order of calls"
sequenceDiagram
  actor M as Mentor
  participant S as Slot
  participant A as act.accept
  participant P as put
  participant C as commit
  participant L as localStorage
  participant H as MentorHome
  M->>S: Presses Accept
  S->>S: preventDefault, read time t
  S->>A: accept(r, time)
  A->>A: editReq(r.id, status and time)
  A->>P: put(new requests, log text)
  P->>C: commit(new state)
  C->>L: setItem("dryrun-1", JSON)
  C->>H: Tell subscribers
  H->>H: Draw again from the new state
  H-->>M: Request appears in Your schedule
```

## Dryrun: other important functions

| Function | File | Parameters | What it does | Returns | Used by |
| --- | --- | --- | --- | --- | --- |
| `review` | `data/data.js`, 111 | `text, item, sectorId` | Counts words and looks for expected points | `{ words, hit, miss, next, tip }` | `Landing`, `Interview` |
| `sector` | `data/data.js`, 108 | `id` | Finds a sector, or gives the first one | Sector object | Most components |
| `read` | `lib/router.js`, 2 | None | Reads the hash without `#/` | Text such as `student` | `App` |
| `go` | `lib/router.js`, 3 | `to` | Changes the URL hash | Nothing | Most components |
| `when` | `lib/format.js`, 2 | `t` | Formats a date and time for India | Text | Lists and sessions |
| `ago` | `lib/format.js`, 3 | `t` | Turns a time into "5 h ago" | Text | `Log`, `AdminHome` |
| `local` | `lib/format.js`, 4 | `t` | Formats a time for a date field | Text such as `2026-12-26T17:00` | `Slot`, `Mentors` |
| `tomorrow` | `lib/format.js`, 5 | None | Gives tomorrow at 5 pm | Text for a date field | `Mentors` |
| `booked` | `data/store.js`, 88 | `l` | Keeps accepted requests and sorts by time | New list | `StudentHome`, `MentorHome` |
| `send` | `pages/Practice.jsx`, 15 | `e` | Checks the answer, stores it, waits, then asks the next | Nothing | `Interview` form |
| `choose` | `pages/Practice.jsx`, 43 | `k` | Stores a quiz choice and saves the score at the end | Nothing | `Quiz` options |
| `thumbs` | `lib/chairs.js`, 66 | None | Draws eight chair pictures once | Promise of pictures | `Chair` |
| `row` | `lib/chairs.js`, 20 | `canvas, start, onPick` | Runs the 3D row on the first page | `{ pick, stop }` | `Landing` |

### How review checks an answer

```js title="dryrun/src/data/data.js, lines 110 to 118" start=110
/* Simple checks that stand in for the AI until the backend is connected */
export function review(text, item, sectorId) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const hit = item.keys.filter(k => k[1].test(text)).map(k => k[0]), miss = item.keys.filter(k => !k[1].test(text)).map(k => k[0]);
  const story = ['hr', 'behavioural'].includes(sectorId);
  const next = words < 20 ? 'Too short to judge. Add one real example.' : words > 200 ? 'Long. Cut it to about a minute of talking.'
    : miss.length ? `Add ${miss[0]}.` : story && !/\d/.test(text) ? 'Add one number, so the story feels real.' : 'Good shape. Now say it aloud.';
  return { words, hit, miss, next, tip: item.tip };
}
```

Each question has a list named `keys`. Every key holds a label and a **regular expression**, which is a text pattern. If the pattern is found, the label goes into `hit`. If not, it goes into `miss`. This is not artificial intelligence. It checks for words, not for meaning. The README names this function as the place to connect the AI backend.

```mermaid caption="Decision order inside review(). The first match gives the advice."
flowchart TB
  A[Answer text] --> B{Under 20 words?}
  B -->|Yes| B1[Too short to judge]
  B -->|No| C{Over 200 words?}
  C -->|Yes| C1[Cut it shorter]
  C -->|No| D{A key point missing?}
  D -->|Yes| D1[Add the first missing point]
  D -->|No| E{HR or Behavioural, and no number?}
  E -->|Yes| E1[Add one number]
  E -->|No| F[Good shape]
```

# Libraries and Dependencies

> Summary: What is installed, which version, where it is used, and what is a browser feature.

## Installed packages in Dryrun

| Library | Version | Purpose | Where used | Why it is used |
| --- | --- | --- | --- | --- |
| `react` | 19.3.1 | Builds the screens from components | Every file that uses a hook | The same data is shown on three dashboards |
| `react-dom` | 19.3.1 | Puts the components in the page | `main.jsx` | React needs it in a browser |
| `three` | 0.188.0 | Draws the eight chairs | `chairs.js` | A browser has no simple 3D drawing of its own |
| `vite` (development) | 8.4.6 | Development server and build tool | `package.json` commands | Fast start, and it turns JSX into JavaScript |
| `@vitejs/plugin-react` (development) | 6.4.0 | JSX and quick updates while editing | `vite.config.js` | Vite needs it for React |

Versions are from `package-lock.json`. It lists 47 packages in total, because these packages need others and some are for other operating systems.

> **Checked and not installed:** React Router, Axios, Tailwind CSS, Bootstrap, Material UI, React Icons, Lucide, Redux, Zustand, Framer Motion, React Hook Form and Yup. If an examiner asks, the project uses its own small code or a browser feature for these jobs.

## Each library in the project

### React

React is a library for building screens from components. Components import only the hooks they need.

```jsx title="dryrun/src/pages/Practice.jsx, lines 1 to 6" start=1
import { useEffect, useRef, useState } from 'react';
import { review, sector, SECTORS } from '../data/data.js';
import { act, person, useStore } from '../data/store.js';
import { when } from '../lib/format.js';
import { go } from '../lib/router.js';
import { Chair, Empty, Notes } from '../components/ui.jsx';
```

### React DOM

React describes the screen. React DOM draws it in the browser. It is used once.

```jsx title="dryrun/src/main.jsx, line 5" start=5
createRoot(document.getElementById('root')).render(<App />);
```

`document.getElementById('root')` finds the empty `<div>` in `index.html`. `render(<App />)` fills it.

### three.js

three.js draws 3D scenes on a `<canvas>`. A scene needs objects, a camera, lights and a renderer. `chairs.js` builds each chair from code, so no 3D file is downloaded.

```js title="dryrun/src/lib/chairs.js, lines 1 to 3" start=1
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SECTORS } from '../data/data.js';
```

The library is large. In the production build its file is about 563 kB, against 269 kB for the rest of the JavaScript. For this reason it is loaded with `import('../lib/chairs.js')` after the page appears. This is called a **dynamic import**. Vite warns about this file size during the build. The warning is not an error.

### Fonts

The font files are in `src/styles/fonts/` with their licences, so the site needs no internet for them. `@font-face` rules at the top of `style.css` load them, and the variables `--display` and `--sans` name them.

### Vite and its React plugin

Browsers cannot read JSX. Vite changes it to JavaScript, runs a development server and makes the final files.

```js title="dryrun/vite.config.js, lines 1 to 4" start=1
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ base: './', plugins: [react()], server: { port: 5198, strictPort: true } });
```

| Setting | Meaning |
| --- | --- |
| `base: './'` | Built files use relative paths, so the site can sit in any folder |
| `plugins: [react()]` | Turns on React support |
| `port: 5198` | The address becomes `http://localhost:5198` |
| `strictPort: true` | Stops with an error if the port is busy, instead of choosing another |

## Browser and React features that need no package

| Job | Often done with | Used here instead |
| --- | --- | --- |
| Page routing | React Router | `location.hash` and the `hashchange` event |
| Shared state | Redux or Context | `useSyncExternalStore`, built into React |
| Saving data | A database | `localStorage` |
| Dialogs | Material UI | The HTML `<dialog>` element |
| Form checks | Yup, React Hook Form | `required`, `type="email"`, `pattern`, `min`, `maxLength` |
| Date picker | A date library | `<input type="datetime-local">` |
| Date text | Moment.js | `toLocaleString` and `Intl.DateTimeFormat` |
| Page animation | Framer Motion | CSS transitions, `requestAnimationFrame` |

# UI Elements and Their Working

> Summary: What each visible element is, who draws it, how it is styled and what it does.

## Dryrun

| Element | Page | Created by | Main CSS | Controlled by | On interaction |
| --- | --- | --- | --- | --- | --- |
| Header and navigation | All | `App` | `header`, `nav a` | `TABS`, `at` | Link changes the hash. The current tab turns white |
| Demo view switch | All, signed in | `App` | `.as`, `select` | `act.signIn`, `go` | Signs in as another demo role |
| 3D chair row | First page | `Landing`, `chairs.js` | `.hero canvas` | `row()` | Click finds the chair and calls `setPick` |
| Sector buttons | First page | `Landing` | `.seats` | `setPick`, `keys` | Click or arrow keys choose a sector |
| Login form | Sign in | `Login` | `.gate`, `.form` | `enter` | Opens the dashboard or shows an error |
| Registration form | Join, Accounts | `PersonForm` | `.form`, `.two` | `onSave` | Saves, or shows "This email is already in use." |
| Buttons | All | Each component | `.btn`, `.soft`, `.stop`, `.wide` | `onClick` | Shrinks slightly while pressed |
| Mentor cards | Mentors | `Mentors` | `.people` | `busy(m)` | Button text depends on the request status |
| Filter | Mentors | `SectorPick` | `.picks` | `setSec` | List shows one sector |
| Search bar | Activity | `AdminLog` | `.find` | `setQ` | Filters while typing |
| Modal dialog | Mentors, Accounts | `Mentors`, `AdminPeople` | `dialog` | `dlg.current.showModal()` | Opens above the page. Esc closes it |
| Row lists | Sessions, schedule, accounts | Pages of all roles | `.rows` | Store data | Buttons act on that row |
| Status tag | Sessions | `StudentSessions` | `.tag.accepted` and others | `SAY[r.status]` | Colour and text follow the status |
| Loading dots | Interview | `Interview` | `.dots` | `wait` | Shown for 0.9 seconds after an answer |
| Quiz options | Quiz, chat | `Quiz`, `Session` | `.opts` | `choose`, `act.pickQuiz` | Right answer turns green, wrong choice turns red |
| Empty message | All lists | `Empty` | `.empty` | List length | Tells the user what will appear here |

Dryrun has no sidebar menu, no data tables and no pop-up notifications. In the interview room, an `<aside>` beside the chat shows the sector and stays in place while scrolling.

![Mentor list with the request dialog open.](images/d-ask.jpg)

![Quiz after a wrong choice. The colours come from the yes, no and dim classes.](images/d-quiz.jpg)

### The dialog, step by step

1. `Mentors` creates a reference with `dlg = useRef()` and gives it to `<dialog ref={dlg}>`.
2. "Ask for a session" stores the mentor in `who`, clears the note and calls `dlg.current.showModal()`.
3. The browser darkens the page and keeps keyboard focus in the dialog.
4. Clicking outside the form closes it, because the click target is then the dialog itself.
5. "Send request" calls `act.ask`, closes the dialog and opens the Sessions page.

# Routing and Navigation

> Summary: Every route, how the URL chooses a page, and how access is checked.

## Hash routing

Dryrun uses the part of the URL after `#`, called the **hash**. For example, `http://localhost:5198/#/student/mentors`. The browser does not send the hash to a server, so changing it does not reload the page. This also lets the built files work on a simple file server.

React Router is not installed. The project has its own small router:

```js title="dryrun/src/lib/router.js, lines 2 to 3" start=2
export const read = () => location.hash.replace(/^#\/?/, '');
export const go = to => { location.hash = '#/' + to; };
```

```jsx title="dryrun/src/App.jsx, line 13" start=13
const PAGES = { login: Login, join: Join, student: StudentHome, 'student/mentors': Mentors, 'student/sessions': StudentSessions, mentor: MentorHome, 'mentor/students': MentorStudents, admin: AdminHome, 'admin/people': AdminPeople, 'admin/log': AdminLog };
```

- `read()` turns `#/student/mentors` into `student/mentors`.
- `PAGES` links each path to a component.
- In `App`, the effect on line 17 listens for hash changes, stores the new path and scrolls to the top.
- Lines 18 to 23 check who is signed in and choose the page to show. Chapter 13 explains them.

## Route table: Dryrun

| Route | Component | Purpose | Access |
| --- | --- | --- | --- |
| `#/` | `Landing` | Public first page | Everyone |
| `#/practice/<sector>` | `Interview` | Practice interview | Everyone |
| `#/quiz/<sector>` | `Quiz` | Sector quiz | Everyone |
| `#/login` | `Login` | Sign in | Everyone |
| `#/join` | `Join` | Ask for an account | Everyone |
| `#/student` | `StudentHome` | Student dashboard | Student |
| `#/student/mentors` | `Mentors` | Find a mentor | Student |
| `#/student/sessions` | `StudentSessions` | Requests and sessions | Student |
| `#/mentor` | `MentorHome` | Requests and schedule | Mentor |
| `#/mentor/students` | `MentorStudents` | Accepted students | Mentor |
| `#/admin` | `AdminHome` | Signups and activity | Admin |
| `#/admin/people` | `AdminPeople` | Accounts | Admin |
| `#/admin/log` | `AdminLog` | Full log | Admin |
| `#/session/<id>` | `Session` | Session chat | The student and mentor of that session |
| Any other path | Message in `App` | "Page not found" | Everyone |

`<sector>` is one of `hr`, `coding`, `technical`, `aptitude`, `behavioural`, `finance`, `marketing` or `data`. An unknown sector opens HR, because `sector()` falls back to the first one.

## Access check

```mermaid caption="How App chooses the page for a path"
flowchart LR
  A[URL path] --> B{Needs an account?}
  B -->|No| P[Public page]
  B -->|Yes| C{Signed in?}
  C -->|No| L[Login]
  C -->|Yes| E{Role fits?}
  E -->|Yes| Q[The page]
  E -->|No| R[Own home page]
```

A path needs an account when it starts with `student`, `mentor`, `admin` or `session`. The role fits when it is the first word of the path. A `session` path accepts every role here, and `Session` then checks that the user belongs to it.

After login the user goes to the home page of their role, not to the page they first asked for.

> **Security note.** This check runs in the browser, and the data is also in the browser. It guides honest users but does not protect data. A real backend must check the role again for every request.

## Moving between pages

| Method | Code | Used for |
| --- | --- | --- |
| Link | `<a href="#/join">` | Header tabs and text links |
| Function | `go('student/sessions')` | After saving something |
| Redirect | `useEffect(() => { if (at !== path) go(at); }, [at, path])` | When access is refused |

# API Integration and Backend Communication

> Summary: No project API exists yet. This chapter shows the real network use and the points where a backend will connect.

## Current state

The source code was searched for `fetch`, `XMLHttpRequest`, `axios`, `WebSocket`, `Authorization` and `.env` use. None is present in the code written for this project. There is no API base URL, no service file and no token.

| Topic asked in a review | Detail |
| --- | --- |
| Project API endpoints | None |
| GET, POST, PUT, DELETE calls | None |
| Authentication header or token | None |
| Data source | `localStorage` key `dryrun-1` |
| Backend named in the source | Flask and SQLite |

## localStorage as a stand-in

`localStorage` stores text under a key, in one browser on one computer. The code turns objects into text with `JSON.stringify` and back with `JSON.parse`.

```js title="dryrun/src/data/store.js, lines 39 to 45" start=39
let state;
try { state = JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
if (!state?.people) state = seed();
const subs = new Set();
const commit = next => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep in memory */ } subs.forEach(f => f()); };
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { state = JSON.parse(e.newValue); subs.forEach(f => f()); } });
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => state);
```

| Line | Meaning |
| --- | --- |
| 40 | Reads saved data. `catch` covers damaged data or blocked storage |
| 41 | Uses the sample data if nothing valid was found |
| 43 | Replaces the state, saves it and tells React |
| 44 | Hears changes made in **another tab**. A student tab and a mentor tab stay in step |
| 45 | Connects React components to this data |

Limits: the data does not travel to another computer, clearing browser data removes it, and any user can edit it in the developer tools.

## Where a backend will connect

> **Suggested, not implemented.** The endpoints in this section are examples for future work. They do not exist, and no response from them has been tested.

`dryrun/src/data/store.js` begins with the comment "The Flask + SQLite backend replaces this file." The components call only `act` and `useStore`. If these keep the same names, most components need small changes.

| Current function | Suggested endpoint | Method | Component |
| --- | --- | --- | --- |
| `act.signIn` | `/api/login` | POST | `Login` |
| `act.signUp` | `/api/signups` | POST | `Join` |
| `act.decide` | `/api/signups/<id>` | PUT | `AdminHome` |
| `act.addPerson` | `/api/people` | POST | `AdminPeople` |
| `act.removePerson` | `/api/people/<id>` | DELETE | `AdminPeople` |
| `act.ask` | `/api/requests` | POST | `Mentors` |
| `act.accept`, `reject`, `finish` | `/api/requests/<id>` | PUT | `Slot`, `MentorHome`, `Session` |
| `act.say`, `sendQuiz` | `/api/requests/<id>/messages` | POST | `Session` |
| `review` | `/api/review` | POST | `Interview`, `Landing` |

One change needs care. Actions now finish at once, while a server takes time. Code such as `const r = act.signIn(e); if (r.error)` will need `await`, a loading state and an error message. Chapter 15 gives an example.

# Authentication and User Roles

> Summary: How the demo sign in works, where it is stored, and what each role can open.

## What exists

It shows the screens for each role. It does not prove who the user is.

| Topic | Detail |
| --- | --- |
| Roles | Student, mentor, admin |
| Sign in | Email address |
| Password | None |
| Stored value | `me` (person id) in `dryrun-1` |
| Registration | Yes, with admin approval |
| Sign out | `act.signOut` sets `me` to `null` |
| Token or cookie | None |

## Dryrun: sign in

```js title="dryrun/src/data/store.js, lines 53 to 58" start=53
  signIn(email) {
    const mail = email.trim().toLowerCase(), p = state.people.find(x => x.email === mail);
    if (p) { put({ me: p.id }, 'signed in', p.name); return { role: p.role }; }
    return { error: state.signups.some(x => x.email === mail) ? 'Your account is waiting for an admin to approve it.' : 'No account uses this email.' };
  },
  signOut: () => put({ me: null }, 'signed out'),
```

1. The email is trimmed and changed to lower case.
2. The code looks for a person with that email.
3. If found, `me` is set and the role is returned.
4. If not found, the message depends on whether a signup is waiting for approval.
5. `Login` shows the error, or calls `go(r.role)`. The role names match the route names, so `mentor` opens `#/mentor`.

```mermaid caption="Dryrun: joining, approval and first sign in"
sequenceDiagram
  actor N as New user
  participant J as Join
  participant S as store.js
  actor A as Admin
  participant H as AdminHome
  participant L as Login
  N->>J: Fills PersonForm
  J->>S: act.signUp(f)
  alt Email already used
    S-->>J: Error text
    J-->>N: Shows the error
  else New email
    S->>S: Adds to signups
    J-->>N: Your account needs approval
  end
  A->>H: Presses Approve
  H->>S: act.decide(id, true)
  S->>S: Moves signup to people
  N->>L: Enters email
  L->>S: act.signIn(email)
  S-->>L: role
  L-->>N: Opens that role's dashboard
```

The state stays in `localStorage`, so the user is still signed in after a page refresh.

## Form validation

| Field | Check | Where |
| --- | --- | --- |
| Name | Required, and must hold more than spaces (`pattern=".*\S.*"`) | `PersonForm` |
| Email | Required and shaped like an email | `PersonForm`, `Login` |
| Email | Not used by another person or signup | `act.signUp`, `act.addPerson` |
| Mentor text | Required, 90 characters at most | `PersonForm` |
| Session time | Required. A new request must not be in the past | `Mentors`, `Slot` |

The browser runs the first type of check from HTML attributes. The second type is JavaScript that returns an error text.

## What each role can open

| Role | Pages | Actions |
| --- | --- | --- |
| Dryrun student | Home, Mentors, Sessions, own chats | Ask for a session, chat, answer quiz cards |
| Dryrun mentor | Requests, Students, own chats | Accept, turn down, change time, send quiz cards, finish |
| Dryrun admin | Signups, Accounts, Activity | Approve, reject, add and remove accounts, read the log |

The header is also built from the role.

# Styling and Responsive Design

> Summary: How the CSS is organised, the colours and fonts, and how each layout changes on a phone.

## CSS structure

The project has **one CSS file** and no CSS framework. The file starts with fonts and variables, then basic rules, then one group per screen, then the phone rules.

|  | Detail |
| --- | --- |
| File | `src/styles/style.css` |
| Heading font | Funnel Display |
| Text font | Funnel Sans |
| Malayalam font | Not used |
| Shape | Large round corners |
| Main breakpoint | 860px |

There are no component-specific CSS files. A class such as `.shelf` belongs to one screen. Classes such as `.btn`, `.acts` and `.empty` are shared.

## Colours

Colours are stored in CSS variables at the top of the file. Change the variable and every use changes.

| Variable | Value | Used for |
| --- | --- | --- |
| `--ink` | `#1d1b26` | Text, main buttons |
| `--seat` | Set by JavaScript | Colour of the current sector |

### One variable that colours the whole page

In Dryrun, `App` sets `--seat` to the sector's colour. CSS mixes it into the background. Changing the chair therefore changes the page without any extra rule.

```css title="dryrun/src/styles/style.css, lines 45 to 49" start=45
.app { min-height: 100svh; background: color-mix(in oklab, var(--seat) 17%, #eff1f4); transition: background .6s; display: flex; flex-direction: column; }
.small { font-size: .9375rem; color: var(--dim); }
.btn { min-height: 50px; padding: 0 24px; border-radius: 99px; background: var(--ink); color: #fff; font-weight: 600; white-space: nowrap; transition: background .2s, scale .2s var(--ease); }
.btn:hover { background: #38344a; } .btn:active { scale: .97; } .btn:disabled { opacity: .4; cursor: not-allowed; }
.btn.soft { background: color-mix(in oklab, var(--seat) 20%, #fff); color: var(--ink); } .btn.soft:hover { background: color-mix(in oklab, var(--seat) 34%, #fff); }
```

`color-mix(in oklab, var(--seat) 17%, #eff1f4)` means 17% sector colour and 83% light grey.

## Flexbox and Grid

| Tool | Best for | Example |
| --- | --- | --- |
| Flexbox | Items in one row or column | `header { display: flex; align-items: center; gap: 26px; }` in Dryrun |
| Grid | Rows and columns together | `.room { grid-template-columns: minmax(250px, 370px) 1fr; }` in Dryrun |

`clamp(small, preferred, large)` gives a size that grows with the screen but stays between two limits. It is used for headings and page edges, so fewer breakpoints are needed.

## Responsive layout

A **media query** applies rules only at certain widths. This part of the Dryrun phone section turns several layouts into one column:

```css title="dryrun/src/styles/style.css, lines 129 to 133" start=129
@media (max-width: 860px) {
  header { flex-wrap: wrap; gap: 6px 12px; padding: 14px var(--edge) 10px; } .brand { flex: 1; } .who { order: 1; } nav { order: 2; flex: 1 0 100%; overflow-x: auto; } nav a { padding: 11px 15px; white-space: nowrap; } [data-home] nav { display: none; } .as span { display: none; } .who > button { padding: 11px 8px; }
  .hero { height: calc(100svh - 74px); min-height: 590px; } .hero-top { flex-direction: column; gap: 16px; } .hero h1 { font-size: 18.6vw; } .hero-top > div { padding: 0; width: auto; } .hero-top p { font-size: 1.0625rem; } .hero-top .acts { margin-top: 16px; } .hero-top .btn { padding: 0 19px; }
  .seats { justify-content: flex-start; overflow-x: auto; bottom: 14px; scrollbar-width: none; } .seats button { white-space: nowrap; background: #ffffff80; flex: none; }
  .try, .ways, .state, .room, .gate { grid-template-columns: minmax(0, 1fr); } .try { border-radius: 32px 32px 0 0; } .try-a { padding: 20px; } .way { padding: 26px; } .talk { min-height: 0; padding: 0 0 26px; } .talk .chair { height: 300px; } .talk > span:last-child { padding: 0 26px; } .quiz, .meet { min-height: 260px; }
```

| Screen | Wide layout | Phone layout |
| --- | --- | --- |
| Dryrun first page | Title and text side by side, eight chairs | Stacked. The chosen chair stays in the centre |
| Dryrun interview | Sector panel beside the chat | Small sector panel above the chat |
| Dryrun mentors | Two cards in a row | One card in a row |

![The first page at a width of 390 pixels.](images/d-mobile.jpg)

The 3D code also responds. In `chairs.js`, `narrow` becomes true when the canvas is narrower than 1.15 times its height, and the camera moves closer.

## Design details that help users

- `:focus-visible` draws a clear outline for keyboard users.
- `prefers-reduced-motion` turns off animation for people who ask their system for less motion.
- Buttons are at least 44 pixels high in most places, so they are easy to tap.
- `aria-pressed`, `aria-current` and `aria-live` tell screen readers what changed. The CSS also uses `aria-pressed` to colour the chosen button, so look and meaning stay together.

## Changing the design safely

| You want to | Change this | Do not change |
| --- | --- | --- |
| Use a new main colour | Variables in `:root` | Class names |
| Change a sector colour | `color` in `SECTORS`, `dryrun/src/data/data.js` | The sector `id` |
| Change spacing or corners | `padding`, `gap`, `--r` | `display: grid` lines, until you have tested on a phone |
| Change a font | `@font-face` or the font import, then `--display` or `--sans` | Font use inside each class |
| Rename a class | Both the CSS and every place that uses it |  |

Restyle them freely, but do not rename them without changing the JavaScript.

# Complete User Workflows

> Summary: Five real workflows, from the first click to the final screen.

## 1. Practise an interview

| Step | Detail |
| --- | --- |
| Start | `#/`, `Landing` |
| Action | Choose a chair, then press "Start the HR interview" |
| Component | `Interview`, with `id="hr"` |
| Handler and function | Form `onSubmit` calls `send(e)` |
| Processing | `review()` checks the words, then `done` gets the answer and its notes |
| API | None. A 0.9 second wait stands in for the AI |
| State update | `done`, `text`, `wait`. After question 4, `act.practised` saves the result |
| Final UI | "That is the interview." with the number of points covered |

```mermaid caption="Interview loop"
flowchart TB
  A[Question shown] --> B[User types]
  B --> C[send]
  C --> D[review]
  D --> E[Dots for 0.9 s]
  E --> F[Notes shown]
  F --> G{Four answers?}
  G -->|No| A
  G -->|Yes| H[Save result and show summary]
```

## 2. Take a quiz

1. The user opens `#/quiz/hr`. `App` shows `Quiz`.
2. The user presses an option. `onClick` calls `choose(k)`.
3. `choose` stores the option in `picks[i]`. All options are now disabled.
4. React draws the right answer in green, a wrong choice in red, and the explanation.
5. "Next question" runs `setI(i + 1)`.
6. After question 4, `choose` counts the right answers and calls `act.practised`.
7. "See result" shows the score and a review of every question.
8. For a signed-in student, `StudentHome` now shows "Best quiz: 3 of 4", for example.

## 3. Book and hold a mentor session

```mermaid caption="Status of a request, with the function that changes it"
stateDiagram-v2
  [*] --> waiting: act.ask
  waiting --> accepted: act.accept
  waiting --> rejected: act.reject
  accepted --> accepted: act.accept with a new time
  accepted --> done: act.finish
  rejected --> [*]
  done --> [*]
```

1. The student opens `Mentors` and presses "Ask for a session". A dialog opens.
2. "Send request" calls `act.ask(who, note, time)`. The new request has status `waiting`.
3. The mentor opens `MentorHome` and sees the request, because the list is filtered by mentor id.
4. The mentor changes the time if needed and presses Accept. `Slot` calls `act.accept`.
5. Both people can open `#/session/<id>`. `Session` checks that the user is one of the two.
6. Messages go through `act.say`. The mentor can press "Send a quiz question", which calls `act.sendQuiz`.
7. The student presses an option. `act.pickQuiz` stores it in that message.
8. The mentor presses "Finish session". The status becomes `done` and the message box closes.

![Session chat from the student's side.](images/d-session.jpg)

## 4. Join and get approved

| Step | Detail |
| --- | --- |
| Start | `#/join`, `Join` with `PersonForm` |
| Action | Fill the form and press "Ask to join" |
| Function | `onSave` calls `act.signUp(f)` |
| Processing | The email is cleaned and compared with all people and signups |
| State update | A new record in `signups` and a log line |
| Admin side | `AdminHome` shows the record. Approve calls `act.decide(id, true)` |
| Final UI | The user can sign in. Before approval, `Login` says the account is waiting |

## 5. Manage accounts

1. The admin opens `#/admin/people`. `AdminPeople` lists students or mentors.
2. "Add an account" opens the dialog with `PersonForm`. `act.addPerson` saves it without an approval step.
3. "Remove" sets `gone` to that person's id. The row now asks to confirm.
4. The second "Remove" calls `act.removePerson`, which also deletes the person's requests.
5. The change appears in the Activity page, because `put` writes a log line.

# Important Code Explained

> Summary: Eight code blocks from the project, explained line by line.

The code in this chapter is unchanged. Some lines are long in the source. A long line is wrapped here, and only its first part has a line number.

## 1. App: state and header data

```jsx title="dryrun/src/App.jsx, lines 15 to 25" start=15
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
```

| Line | Explanation |
| --- | --- |
| 16 | Reads the shared state. Creates `path` and `pick`. `useState(read)` passes the function itself, so React calls it once |
| 17 | Listens for hash changes. The returned function removes the listener. `[]` means: run once |
| 18 | Finds the signed-in person. `path.split('/')` gives the first word in `a` and the second in `b` |
| 20 | Decides if the path needs a role. `session` needs any signed-in user |
| 21 to 22 | Chooses `login` or the user's own home page when access is refused |
| 23 | Changes the URL to match the page shown |
| 24 | Finds the sector that colours the page |
| 25 | Gets the component for the path. The capital letter lets JSX use it as `<Page />` |

**Why it is written this way:** the app has a small, fixed list of pages, so one object and a few lines replace a routing library.

**To reuse it:** add a line to `PAGES` for each new page, and a line to `TABS` in `Shell.jsx` for a header link.

## 2. App: choosing the page

```jsx title="dryrun/src/App.jsx, line 28" start=28
    {!at ? <Landing pick={pick} setPick={setPick} /> : a === 'practice' ? <Interview key={sec.id} id={sec.id} /> : a === 'quiz' ? <Quiz key={sec.id} id={sec.id} /> : at !== 'login' && a === 'session' ? <Session key={b} rid={b} /> : Page ? <Page key={at} /> : <main className="page"><h1>Page not found</h1><a href="#/">Back to the start</a></main>}
```

This is one chain of `condition ? A : B`. Read it as a list of questions:

1. Is the path empty? Show `Landing`.
2. Does it start with `practice`? Show `Interview`.
3. Does it start with `quiz`? Show `Quiz`.
4. Is it a session, and is the user allowed? Show `Session`.
5. Is there a component in `PAGES`? Show it.
6. If nothing matched, show "Page not found".

## 3. The shared store

```js title="dryrun/src/data/store.js, lines 42 to 49" start=42
const subs = new Set();
const commit = next => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep in memory */ } subs.forEach(f => f()); };
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { state = JSON.parse(e.newValue); subs.forEach(f => f()); } });
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => state);
const id = () => Math.random().toString(36).slice(2, 9);
export const person = (s, pid) => s.people.find(p => p.id === pid) || { name: 'Removed account', role: 'student' };
const put = (patch, what, who = person(state, state.me).name) => commit({ ...state, ...patch, log: what ? [{ t: Date.now(), who, what }, ...state.log].slice(0, 200) : state.log });
const editReq = (rid, patch) => state.requests.map(r => r.id === rid ? { ...r, ...patch } : r);
```

| Line | Explanation |
| --- | --- |
| 42 | `subs` holds functions that React wants called after a change. A `Set` holds each one once |
| 43 | `commit` replaces the state, saves it as text, then calls every subscriber |
| 44 | The `storage` event fires in other tabs, so they load the new state |
| 45 | `useSyncExternalStore` needs two functions: how to subscribe, and how to read the current value |
| 46 | Makes a short random id. This is enough for a demo, not for a real database |
| 47 | Finds a person, with a safe answer if the account was removed |
| 48 | `{ ...state, ...patch }` copies the state and puts the changes on top. The log keeps 200 lines |
| 49 | Copies the list and changes one request |

**Important syntax:** `...` is the spread operator. It copies the content of an object or list. React compares old and new objects, so the code makes a new object and never edits the old one.

**To modify it:** add new actions inside `act` and call `put`. Do not assign to `state` in another file.

## 4. Login

```jsx title="dryrun/src/pages/Account.jsx, lines 6 to 10" start=6
export function Login() {
  const [email, setEmail] = useState(''), [err, setErr] = useState('');
  const enter = e => { const r = act.signIn(e); if (r.error) setErr(r.error); else go(r.role); };
  return <main className="gate"><Chair id="technical" /><section><h1>Sign in</h1>
    <form className="form" onSubmit={e => { e.preventDefault(); enter(email); }}><label>Email<input type="email" required autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); setErr(''); }} /></label>{err && <p className="err" role="alert">{err}</p>}<button className="btn">Sign in</button></form>
```

| Line | Explanation |
| --- | --- |
| 7 | Two state values: the typed email and the error text |
| 8 | `enter` signs in. If the result has `error`, it is shown. If not, the user goes to the page named after the role |
| 10 | `e.preventDefault()` stops the browser from reloading the page. The input shows `email` and updates it on every key press. This is a **controlled input** |

`{err && <p ...>}` shows the paragraph only when `err` is not empty. `role="alert"` makes screen readers read it at once.

## 5. PersonForm, a reusable form

```jsx title="dryrun/src/components/ui.jsx, lines 17 to 23" start=17
export function PersonForm({ onSave, button }) {
  const [f, set] = useState({ name: '', email: '', role: 'student', sector: 'hr', about: '' }), [err, setErr] = useState('');
  const on = k => e => set({ ...f, [k]: e.target.value });
  return <form className="form" onSubmit={e => { e.preventDefault(); const p = f.role === 'mentor' ? f : { name: f.name, email: f.email, role: f.role }; const bad = onSave(p); setErr(bad || ''); if (!bad) set({ ...f, name: '', email: '', about: '' }); }}>
    <div className="two" role="group" aria-label="Account type">{['student', 'mentor'].map(r => <button type="button" key={r} aria-pressed={f.role === r} onClick={() => set({ ...f, role: r })}>{r === 'student' ? 'Student' : 'Mentor'}</button>)}</div>
    <label>Name<input required pattern=".*\S.*" autoComplete="name" value={f.name} onChange={on('name')} /></label>
    <label>Email<input required type="email" autoComplete="email" value={f.email} onChange={on('email')} /></label>
```

| Line | Explanation |
| --- | --- |
| 18 | All fields are kept in one object, `f` |
| 19 | `on('name')` returns a change handler. `[k]` uses the value of `k` as the field name |
| 20 | Sends mentor fields only for a mentor. `onSave` returns an error text or nothing. The text fields are cleared after success |
| 21 | Two buttons work as a choice. `type="button"` stops them from sending the form |
| 22 to 23 | The browser checks `required`, `pattern` and `type="email"` before `onSubmit` runs |

**Why it is written this way:** the form does not know who uses it. `Join` and `AdminPeople` each pass their own `onSave`.

## 6. Interview: sending an answer

```jsx title="dryrun/src/pages/Practice.jsx, lines 13 to 21" start=13
  useEffect(() => { if (done.length) end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [done, wait]);
  const timer = useRef(); useEffect(() => () => clearTimeout(timer.current), []);
  function send(e) {
    e.preventDefault(); if (!text.trim() || wait) return;
    const all = [...done, { text: text.trim(), n: review(text, s.chat[done.length], id) }];
    setDone(all); setText(''); setWait(true);
    timer.current = setTimeout(() => { setWait(false); box.current?.focus({ preventScroll: true }); }, 900);
    if (all.length === s.chat.length) act.practised({ sector: id, kind: 'chat', n: all.length }, `finished a practice ${s.name} interview`);
  }
```

| Line | Explanation |
| --- | --- |
| 13 | After each new answer, scrolls to the end of the chat |
| 14 | `timer` keeps the timeout number. The cleanup function stops it if the user leaves the page |
| 16 | Ignores an empty answer or a second press while waiting |
| 17 | Builds the new list. `done.length` is the number of the current question |
| 18 | Saves the list, clears the box and shows the dots |
| 19 | After 900 milliseconds, hides the dots and puts the cursor back in the box |
| 20 | After the last question, saves the result for the dashboards |

**To connect a real AI:** make `send` an `async` function, replace the call to `review()` with a request, and set `wait` to `false` when the reply or an error arrives.

## 7. Landing: joining React and three.js

```jsx title="dryrun/src/pages/Landing.jsx, lines 10 to 15" start=10
  useEffect(() => {
    let dead = false;
    import('../lib/chairs.js').then(m => { if (dead) return; ctl.current = m.row(canvas.current, latest.current, setPick); }).catch(() => setFlat(true));
    return () => { dead = true; ctl.current?.stop(); };
  }, [setPick]);
  useEffect(() => { latest.current = pick; ctl.current?.pick(pick); }, [pick]);
```

| Line | Explanation |
| --- | --- |
| 11 | `dead` becomes true if the user leaves before the 3D code has loaded |
| 12 | Loads `chairs.js` only now. `row()` draws the chairs and returns controls, kept in `ctl`. If loading fails, `flat` hides the canvas |
| 13 | Cleanup: stops the drawing and frees memory |
| 15 | When `pick` changes, tells the 3D row which chair is chosen |

**Why refs are used:** the canvas and the 3D controls are not things React should draw. `useRef` keeps them between draws without causing a new draw.

## 8. A dashboard list

```jsx title="dryrun/src/pages/Student.jsx, lines 40 to 46" start=40
export function StudentSessions() {
  const st = useStore(), list = st.requests.filter(r => r.student === st.me);
  return <main className="page"><h1>Sessions</h1>
    {list.length ? <ul className="rows">{list.map(r => <li key={r.id}><Chair id={r.sector} /><div className="grow"><b>{person(st, r.mentor).name}</b><span>{sector(r.sector).name}, {r.at ? when(r.at) : `you asked for ${when(r.want)}`}</span></div><span className={'tag ' + r.status}>{SAY[r.status]}</span>
      {['accepted', 'done'].includes(r.status) && <button className="btn soft" onClick={() => go('session/' + r.id)}>{r.status === 'done' ? 'Read it' : 'Open'}</button>}</li>)}</ul>
      : <Empty>No sessions yet. <button onClick={() => go('student/mentors')}>Find a mentor</button></Empty>}</main>;
}
```

`list` is worked out from the shared state each time the component draws, so it is never out of date. `list.map(...)` turns each request into one `<li>`. `key={r.id}` lets React follow each row. The button appears only for accepted or finished sessions.

# Installation and Execution Guide

> Summary: How to run the project on a new Windows computer, and how to fix common errors.

## What you need

| Software | Needed for | Notes |
| --- | --- | --- |
| Windows 10 or 11, 64-bit | The setup file | Version 1803 or later |
| Node.js 22.18 or later | Everything | `setup.bat` takes care of it. npm comes with it |
| Chrome or Edge | Opening the site | Any current version |
| VS Code | Editing | Any code editor works |

No environment variables are used. There is no `.env` file, and no backend has to be started.

## Quick setup

1. If the project came as a ZIP, right-click it and choose **Extract All**.
2. Open the project folder and double-click `setup.bat`. If Windows says "Windows protected your PC", choose **More info**, then **Run anyway**.
3. It checks Node.js. If it is missing or too old, Node.js 26.15.1 is downloaded into `.project-tools` in your user folder. Nothing else on the computer is changed.
4. It installs the packages in the exact versions of `package-lock.json`.
5. The project opens in the browser at `http://localhost:5198`.
6. Next time, double-click `start.bat`.

The first setup needs internet. Keep the black window open while you use the project. Press Ctrl + C in it to stop.

## Manual setup

With Node.js installed, open a terminal in the project folder.

| Command | What it does |
| --- | --- |
| `npm ci` | Installs the exact versions from `package-lock.json` |
| `npm install` | Also installs, but may update the lock file. Use it when you add a package |
| `npm run dev` | Starts the development server on port 5198. Changes appear at once |
| `npm run build` | Makes the final files in `dist/` |
| `npm run preview` | Serves `dist/` so you can test the final files |

`index.html` cannot be opened by double-click, because the browser cannot read JSX. Use the start file.

## Setting up VS Code

1. Install VS Code from `https://code.visualstudio.com`.
2. Choose **File, Open Folder** and open the project folder.
3. Double-click `start.bat` in the project folder.
4. Change a file and save it. The browser updates by itself.

## Common errors

| Message or problem | Reason | Solution |
| --- | --- | --- |
| `npm is not recognized` | You typed a command and Node.js is not installed for the whole computer | Use `start.bat`, or install Node.js and open a new terminal |
| `npm.ps1 cannot be loaded because running scripts is disabled` | PowerShell blocks scripts | Type `npm.cmd` instead of `npm` |
| `vite is not recognized` | Packages are not installed | Run `setup.bat` |
| "Something already runs on port 5198" | Dryrun is already running | Open the address, or close the other black window |
| The page is empty | `index.html` was opened by double-click | Use `start.bat` |
| Changes in the demo data look wrong | Old data in `localStorage` | F12, Application, Local storage, clear the data for that address |

# Maintenance and Future Development

> Summary: Practical recipes for changing the code, common mistakes, and what is still to be built.

> **The code in this chapter's recipes is example code.** It is not in the project. Copy it and change it for your need.

## Add a new page in Dryrun

1. Write the component in the page file of its role, here `src/pages/Student.jsx`:

```jsx title="Example: a page for student results"
export function StudentResults() {
  const st = useStore();
  const mine = st.practice.filter(p => p.student === st.me && p.kind === 'quiz');
  return <main className="page">
    <h1>My results</h1>
    {mine.length
      ? <ul className="rows">{mine.map(p => <li key={p.id}><b>{sector(p.sector).name}</b><span>{p.right} of {p.n}</span></li>)}</ul>
      : <Empty>Take a quiz to see results here.</Empty>}
  </main>;
}
```

2. Import it in `App.jsx` and add the **route** to `PAGES`: `'student/results': StudentResults`.
3. Add the **link** to `TABS.student` in `Shell.jsx`: `['student/results', 'Results']`.
4. Open `#/student/results`. The access check already covers it, because the path starts with `student`.

## Create a component

```jsx title="Example: a small label"
export const Badge = ({ text }) => <span className="tag">{text}</span>;
```

Start the name with a capital letter. Export it, import it where needed, then write `<Badge text="New" />`. Put it in `ui.jsx` if more than one page uses it.

## Reuse a component

`<Chair id="data" />` shows the chair of the Data sector. `<Empty>No results.</Empty>` shows an empty message. Import both from `../components/ui.jsx`.

## Add a button

```jsx title="Example: a button that restores the demo data"
<button className="btn soft" onClick={() => act.reset()}>Reset the demo</button>
```

`act.reset` exists in `store.js`, but no screen uses it yet. It also signs the user out, because the sample data starts with `me: null`.

Write `onClick={() => act.reset()}`. Writing `onClick={act.reset()}` runs the function while the page is being drawn.

## Create a form with validation

```jsx title="Example: a feedback form"
function Feedback({ onSave }) {
  const [text, setText] = useState(''), [err, setErr] = useState('');
  function submit(e) {
    e.preventDefault();
    if (text.trim().length < 10) { setErr('Write at least 10 characters.'); return; }
    onSave(text.trim()); setText(''); setErr('');
  }
  return <form className="form" onSubmit={submit}>
    <label>Your feedback<textarea required value={text} onChange={e => setText(e.target.value)} /></label>
    {err && <p className="err" role="alert">{err}</p>}
    <button className="btn">Send</button>
  </form>;
}
```

Use HTML rules such as `required` for simple checks. Use JavaScript for rules the browser does not know. The backend must repeat every check.

## Connect a new API

Create a service file first, so that the address and error handling are in one place.

```js title="Example: src/lib/api.js (this file does not exist yet)"
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, method = 'GET', body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
  return res.json();
}
```

Then use it with a loading state and an error state:

```jsx title="Example: calling the API from a handler"
async function save() {
  setBusy(true); setErr('');
  try { await api('/requests', 'POST', { mentor, note, want }); }
  catch { setErr('Could not send. Try again.'); }
  finally { setBusy(false); }
}
```

If the backend runs on another port, it must allow requests from `http://localhost:5198`. This permission is called CORS. Never put an AI key in frontend code, because every visitor can read it.

## Update a function

1. Search for the function name to find every place that uses it.
2. Check what it returns. `act.signUp` returns text for an error and nothing for success. `PersonForm` depends on this.
3. Change it, then test each screen that uses it.

If you change the shape of saved data, also change `KEY`, for example from `dryrun-1` to `dryrun-2`. Old saved data would otherwise be loaded into new code.

## Change the CSS

Find the class in the browser: right-click the element and choose **Inspect**. Change it there first to test. Then copy the change to the CSS file. Check the page at 390 pixels wide as well.

## Find and fix errors

| Tool | How to open | Use it to |
| --- | --- | --- |
| Console | F12, Console | Read error messages with file and line |
| Elements | F12, Elements | See HTML and CSS |
| Application | F12, Application, Local storage | See or clear the saved data |
| Network | F12, Network | Check that files load |
| React Developer Tools | Browser extension | See props and state of Dryrun components |
| Terminal | Where `npm run dev` runs | Read build errors |

## Common mistakes

| Mistake | Result | Correct way |
| --- | --- | --- |
| Changing state directly, such as `list.push(x)` | The screen does not update | `setList([...list, x])` |
| No `key` in a list | Warning, and rows may mix up | `key={item.id}` |
| Hook inside an `if` | React error | Put all hooks at the top of the component |
| No cleanup in `useEffect` | Listeners add up | Return a cleanup function |
| Forgetting `preventDefault` in a form | The page reloads | Call it first |
| Editing files in `dist/` | Changes are lost at the next build | Edit `src/` |

## Known limits of the current code

These were found while reading the source. They are acceptable for a demo and should be fixed in the full project.

- Dryrun keeps the newest 60 practice results and 200 log lines for all users together.
- When Dryrun removes an account, its requests are deleted, but the old chat records stay in storage.

## Implemented now and planned later

| Implemented | Future work |
| --- | --- |
| Three dashboards, requests, chat, 32 quiz questions, 32 interview questions, approval, activity log | Python backend with SQLite, passwords, Gemini or Claude connection, voice answers |

# Architecture Summary and Viva Guide

> Summary: The frontend on one page, and short answers for a review.

## Summary table

| Topic | Detail |
| --- | --- |
| Architecture | Single page React app |
| Main modules | App, pages, components, data, lib |
| Hierarchy | `App`, then a page, then shared components |
| Function chain | Handler, `act`, `put`, `commit`, `useStore` |
| Libraries | React, three.js, Vite |
| API | None yet |
| Authentication | Demo by email, three roles |
| Styling | One CSS file, `--seat` colour |

**UI architecture:** one header from `TABS`, one page below it, and `<dialog>` windows for forms.

**React concepts shown in Dryrun:** functional components, JSX, props, state, `useState`, `useEffect`, `useRef`, `useSyncExternalStore`, conditional rendering, lists with keys, controlled forms, child to parent callbacks, cleanup and dynamic import.

## Complete architecture on one page

```mermaid caption="The complete Dryrun frontend. The dotted box is planned and not built."
flowchart TB
  U([Visitor, student, mentor, admin]) --> H[index.html and main.jsx]
  H --> A[App: route, role, sector colour]
  A --> N[Header from TABS]
  A --> L[Landing]
  A --> I[Interview, Quiz, Session]
  A --> D[Dashboards from PAGES]
  L --> C3[chairs.js: three.js]
  I --> RV[review: rules for an answer]
  D --> UI[Shared parts: Chair, PersonForm, Empty]
  I --> ACT[act: named actions]
  D --> ACT
  ACT --> CM[put and commit: replace, save, tell]
  CM <--> LS[(localStorage)]
  CM -->|useStore| A
  ACT -.-> B[/Flask, SQLite and an AI service/]
  RV -.-> B
  CSS[style.css: colours, fonts, layout] --- D
  classDef plan stroke-dasharray:5 4,fill:#fff
  class B plan
```

## A two minute explanation for your review

Change the words so that they sound like you.

> **Dryrun.** "Our frontend is a single page application built with React and Vite. `App` reads the URL hash, checks the user's role and shows one page component. Shared data, such as requests and chats, is in `store.js`. Components read it with the `useStore` hook and change it only through functions in `act`. Each change is saved in `localStorage`, and React updates the screen. The interviewer now uses set questions and keyword checks in `review()`. The next step is a Flask backend and an AI service."

## Viva questions

| Question | Short answer |
| --- | --- |
| What is a component? | A function that returns a part of the screen. Example: `Chair` |
| Difference between props and state? | A parent gives props. A component owns its state |
| Why use `useEffect`? | To run code after drawing, such as adding the `hashchange` listener |
| Why return a function from `useEffect`? | To clean up, such as stopping the 3D drawing |
| Why `useRef` and not `useState`? | The value must stay, but changing it should not redraw the screen |
| How do two dashboards share data? | Both read the same store through `useStore` |
| Why no React Router? | There are few routes. The hash and one object are enough |
| Is the login secure? | No. It is a demo. A backend must check passwords and roles |
| Where is the data stored? | In the browser's `localStorage`, as JSON text |
| Is the AI real in Dryrun? | Not yet. `review()` checks length and keywords |
| What does Vite do? | Turns JSX into JavaScript, runs the development server and makes the build |

# Glossary

> Summary: Important words in simple language.

| Term | Meaning |
| --- | --- |
| API | A set of addresses a program can call to get or change data |
| Array | A list of values |
| Asynchronous | Work that finishes later, such as loading a file |
| Backend | The part of an application that runs on a server |
| Breakpoint | A screen width at which the layout changes |
| Build | Making the final files for a browser |
| Callback | A function given to other code, to be called later |
| Component | A function that returns a part of the screen |
| Controlled input | A form field whose value is kept in React state |
| CORS | A rule that decides which websites may call a server |
| CSS variable | A named value in CSS, such as `--ink` |
| Dependency | A package the project needs |
| DOM | The browser's live model of the page |
| Dynamic import | Loading a code file only when it is needed |
| Endpoint | One address of an API |
| Event | Something that happens, such as a click |
| Frontend | The part of an application that runs in the browser |
| Hash | The part of a URL after `#` |
| Hook | A React function whose name starts with `use` |
| JSON | A text format for objects and lists |
| JSX | HTML-like code inside JavaScript |
| `localStorage` | Text storage inside the browser |
| Media query | CSS that applies only to some screens |
| Node.js | A program that runs JavaScript outside the browser |
| npm | The tool that installs JavaScript packages |
| Promise | An object for a result that arrives later |
| Props | Values passed from a parent component to a child |
| Render | To draw the screen from data |
| Route | A URL path linked to a page |
| Single page application | A site that changes screens without loading a new page |
| State | Data that can change and that the screen depends on |
| Token | A code that proves a user has signed in |
| WebGL | The browser feature that draws 3D graphics |

# Conclusion

> Summary: What the project shows and what comes next.

The project follows one idea: an action changes data, and the screen is drawn from that data. Components read a shared store, and all changes pass through named actions.

All screens described here exist and run in a browser. The backend and real AI answers are not built yet. The code keeps these jobs in two clear places, `store.js` and `review()`.

To continue, run the project and follow one workflow from chapter 12 in the source. Then make one small change from chapter 15. After that, connect one action to a backend and test it before moving to the next.

## Source files covered

| Project | Files read for this document |
| --- | --- |
| Dryrun | `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `README.md`, and all files in `src/` |

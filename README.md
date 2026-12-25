# Dryrun

Frontend demo of the AI interview preparation and mock interview platform (BCA project, Aiswarya A.S). React 19, Vite 8 and plain CSS. three.js draws the chairs.

    npm install
    npm run dev      # http://localhost:5198
    npm run build    # makes the finished site in dist/

Demo accounts, no password: `student@demo.test`, `mentor@demo.test`, `admin@demo.test`.
Data is kept in this browser (localStorage key `dryrun-1`). Clear that key to start fresh.

The AI interviewer is not connected yet. It uses set questions and the simple checks in `review()` in `src/data/data.js`; that function is the place to call the backend. `act` in `src/data/store.js` holds every action the backend API needs to provide.

## Folders

| Place | Holds |
|---|---|
| `index.html`, `src/main.jsx` | Where the app starts |
| `src/App.jsx` | The pages and who may open them |
| `src/pages/` | The screens |
| `src/components/` | Pieces that several screens share |
| `src/data/data.js` | Sample content |
| `src/data/store.js` | Data and rules. The backend replaces it |
| `src/lib/` | Code without screens: the chairs, dates, page address |
| `src/styles/` | `style.css` and the fonts |
| `public/` | The tab icon |
| `docs/` | The documentation |

## Setup on a new laptop

1. Right-click the ZIP, choose **Extract All**, and open the new folder.
2. Double-click `setup.bat`. If a blue "Windows protected your PC" box opens, choose **More info**, then **Run anyway**.
3. It checks Node.js, installs a copy for this project if it is missing or too old, installs the packages, and opens the project. The first time needs internet.
4. Later, double-click `start.bat`.

# Construction Wizards – Admin Panel (React + Vite)

## Run
    npm install
    npm run dev

Open http://localhost:5173 → Register or Sign in (demo auth: any email + 6+ char password).

## Change colors / fonts
Edit `src/styles/theme.css` (colors sampled from the Figma). Font is Inter (Google Fonts link in `index.html`). Logo: `public/logo.png`.

## Connect your backend
- Set `VITE_API_URL` in `.env` (copy `.env.example`)
- Replace demo functions in `src/services/authService.js` with real `api()` calls
- Replace `src/data/mock.js` usage in pages with API calls

## Add a new admin page
1. Create `src/pages/admin/MyPage.jsx`
2. Add a `<Route>` in `src/App.jsx`
3. Add a link in `src/components/layout/Sidebar.jsx`

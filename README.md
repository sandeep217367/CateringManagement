Royal Catering - Static HTML/CSS/JS version

What this is
- A static conversion of the original PHP-based catering system into HTML, CSS and JavaScript.
- Uses existing `style.css` and `script.js` for UI and client-side behavior.
- Adds `app.js` which simulates backend features (users, bookings, menu, inquiries) using `localStorage`.

Files added / relevant
- `index.html` - Home / landing page
- `login.html`, `register.html` - User auth (simulated)
- `booking.html` - Multi-step booking form
- `view_booking.html` - User bookings list
- `booking_details.html` - Single booking view
- `admin_login.html`, `admin_dashboard.html`, `manage_menu.html`, `manage_bookings.html`, `manage_users.html` - Admin static pages
- `app.js` - Simulated backend using `localStorage`
- `style.css`, `script.js` - Existing assets reused

How it works
- All dynamic server features are simulated in-browser using `localStorage`.
- Registering stores a user record in `localStorage` (no password hashing).
- Logging in stores a `currentUser` token in `localStorage`.
- Bookings, menu items, and inquiries are stored in `localStorage`.
- Admin login uses a default demo account: username `admin`, password `admin123`.

Limitations
- No real database or server-side validation. This is for demo and prototyping only.
- Passwords are stored in plain text in `localStorage` (NOT secure). Do not use real credentials.
- Email sending, file uploads, and server reports are not available.

How to run locally
1. Open the project folder in your file explorer.
2. Open `index.html` in your browser (Chrome/Edge/Firefox).
3. Use the navigation to register/login and create bookings.

Optional: Serve via a local static server (recommended for some browsers)
- Using Python 3 (from project folder):

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/index.html` in your browser.

Security note
- This static conversion is intended for local demos only. Do not deploy as-is to production.

If you want next
- I can wire up a tiny Node/Express backend with SQLite/MySQL to replace localStorage and support real persistence.
- Or I can export sample JSON data and unit tests for critical UI flows.

Admin quick access (demo only)
- `admin_login.html` - Admin login (username `admin`, password `admin123`)
- `admin_auto_login.html` - One-click demo auto-login (sets admin token in localStorage and redirects to dashboard)

Quick admin login alternatives (for local demos)
- Open `admin_auto_login.html` and click "Auto Login as Admin" to set the demo admin session and go to the dashboard.
- Or open your browser console on any page and run:

```javascript
localStorage.setItem('currentAdmin', JSON.stringify({ username: 'admin', name: 'Administrator' }));
```

Then refresh the page and the Admin Dashboard link will appear.

Security reminder: these methods are only for local testing and not secure for production.

# routewise-frontend

# RouteWise Commute - Frontend

## Project Overview

The frontend of RouteWise Commute, a commuter guide for tro-tros, shared taxis and buses in Accra. It is built with plain HTML, CSS and JavaScript and talks to a separate Node.js and PostgreSQL backend.

Pages: route directory (search, filters, save), route details with live delay updates, saved routes, profile, safety and etiquette guide (filter and bookmark), login, register, and an admin dashboard.

Backend repository: https://github.com/nailasanit2-ai/routewise-backend (the full feature list and API overview are in its README).

## Deployment Links

| Part | Link |
|---|---|
| Frontend (GitHub Pages) | https://nailasanit2-ai.github.io/routewise-frontend/ |
| Backend (Render) | https://YOUR-RENDER-ADDRESS.onrender.com |
| Frontend repository | https://github.com/nailasanit2-ai/routewise-frontend |
| Backend repository | https://github.com/nailasanit2-ai/routewise-backend |

The backend is on Render's free plan and sleeps when idle. Open the backend link first and wait for it to respond, then use the site.

## Login Details

| Role | Email | Password |
|---|---|---|
| Admin | admin@routewise.com | Admin123! |
| Test user | naila@test.com | test1234 |

Feature Checklist

- ✅ Registration, login and logout
- ✅ Profile page with editable name, home area and work/campus area
- ✅ Route directory with search and filters (origin, destination, mode, fare range)
- ✅ Contribute a route (pending until an admin approves it)
- ✅ Save and remove favourite routes, with a saved routes page
- ✅ Route page with live delay updates, and a form to post one
- ✅ Safety and etiquette guide with category filter, search and bookmarks
- ✅ Admin dashboard: statistics, route approval, edit and delete
- ✅ Admin dashboard: flag or delete delay reports
- ✅ Admin dashboard: add, edit and delete safety guides
- ✅ Admin pages restricted to the admin role

## Installation Instructions (run locally)

1. Start the backend first (see the backend README), so it runs at http://localhost:5000.
2. Clone and serve the frontend:
   ```bash
   git clone https://github.com/nailasanit2-ai/routewise-frontend.git
   cd routewise-frontend
   npx serve -l 3000
   ```
3. Open http://localhost:3000

`common.js` uses the local backend when the page is opened on localhost, and the Render backend when the page is online.

## AI Accountability & Attribution Log

| AI tool | Task | What I modified or verified myself |
|---|---|---|
| Claude | Frontend pages and shared helpers, written to match the structure of my own practice project | I gave Claude my practice code as the style to follow (DOM elements at the top, showMessage, async/await with try/catch), created and saved every file myself, and checked each page matches the backend's field names|
| Claude | Deployment steps for GitHub Pages | I put my own Render backend address in common.js, turned on Pages in my repo settings, and tested register, login, saving routes, delay updates and the admin dashboard on the live site |

**Personal reflection:** At first I did not understand how the login token helpers in common.js worked, so I researched on it . I found out its main purpouse and it was used for testing  by logging in, logging out, and checking that the navigation bar changed, and that the Admin link only appeared for the admin account. I also learned that hiding the Admin link is not real security, so I confirmed that the server still blocks a normal user from admin routes with a 403 error.

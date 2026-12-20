# InternExpress

[![CI](https://github.com/pushpakborse/InternExpress/actions/workflows/ci.yml/badge.svg)](https://github.com/pushpakborse/InternExpress/actions/workflows/ci.yml)

An internship application tracker built with the MERN stack. It helps students keep track of their internship applications.

Students often apply to many companies at once and lose track of where each application stands and when to follow up. This app keeps every application in one place, records each status change and shows which follow-ups are due.

- **Repository:** https://github.com/pushpakborse/InternExpress
- **App URL (Docker):** http://127.0.0.1:8080/ (opens on the computer where the containers are running)
- **Deployment:** the app and MongoDB run in separate Docker containers. See [Docker deployment](#docker-deployment) to start them with one command.

## Features

- **Accounts:** register, log in and log out. Each user sees only their own applications.
- **Applications:** add, view, edit and delete, with role, dates, location, job link and notes.
- **Status history:** Applied, Assessment, Interview, Offer or Rejected. Each change is saved with its date and time.
- **Search, filter and sort:** by company, role, location, status, date or follow-up date.
- **Follow-ups:** overdue ones are highlighted, and the dashboard lists those due in the next 7 days.
- **Dashboard:** counts by status, each linking to the matching applications.
- **Validation and errors:** every field is checked on the server, and messages appear next to the field.
- **Metro-line design:** each application moves along a line of stops. Animations show progress and changes, and they turn off when the device asks for reduced motion.
- **Light and dark mode:** follows the device at first, then remembers the choice.
- **Responsive layout:** works on desktop and phone screens.

## Screenshots

### Login

![Login page with an animated metro map](docs/screenshots/login.png)

### Dashboard

![Dashboard with counts by status and a list of follow-ups](docs/screenshots/dashboard.png)

### Applications

![Application list with search, status filter and sorting](docs/screenshots/applications.png)

### Dark mode

![Dashboard in dark mode](docs/screenshots/dashboard-dark.png)

### Application details

![Application details with status history](docs/screenshots/details.png)

### Phone layout

<img src="docs/screenshots/mobile-list.png" alt="Application list on a phone" width="300">

## Technologies

| Part | Technology |
|---|---|
| Frontend | React 19, React Router, Vite |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Validation | Zod |
| Security | JSON Web Tokens in an httpOnly cookie, bcrypt, Helmet, rate limiting |
| Tests | Node.js test runner and Supertest (API), Playwright (browser) |
| Code quality | Oxlint, Prettier, GitHub Actions |
| Hosting | Docker, Docker Compose |

## Architecture

```
React (Vite)  ──  /api requests  ──>  Express  ──  Mongoose  ──>  MongoDB
```

Each API request passes through these steps:

```
route → login check → validation → controller → model
                 any error → central error handler → JSON response
```

```
client/src/
  pages/        one component per page
  components/   shared interface parts
  hooks/        loading data, sending forms, deleting, sliding animations
  services/     all calls to the API
  context/      who is logged in
  constants/    status and sort labels
  utils/        date, follow-up, progress and motion helpers

server/
  src/
    routes/       addresses and their middleware
    controllers/  request handling
    models/       Mongoose schemas
    validators/   Zod schemas
    middleware/   login check, validation, rate limit, errors
    config/       environment and database connection
    utils/        login token and error class
  tests/          API tests

e2e/              browser tests
.github/          automatic checks on every push
```

### Design decisions

- **Ownership is part of every query.** Another user's application returns 404, so the API does not reveal that it exists.
- **A status change is one database operation.** The status and its history cannot get out of step, even if two requests arrive together.
- **Calendar dates are stored as `YYYY-MM-DD` text.** They never shift by a day between time zones.
- **Animations use only CSS and browser features.** No animation library is needed, and moving parts stop after a few seconds, so an open page stays idle.
- **The login token is in an httpOnly cookie.** Scripts on the page cannot read it.

### Problems and solutions

| Problem | Solution |
|---|---|
| Two status changes sent at the same moment could both be recorded. | The check for the old status and the change are one database operation. A test sends two at once and expects one to fail. |
| A date saved as a point in time can show as the day before in another time zone. | Dates without a time are stored and compared as text. |
| Invalid links were refused with a message that did not help: "Invalid URL". | Each rule has its own message, such as "Enter a link starting with http:// or https://". |
| A long company name pushed the details page wider than a phone screen. | Long words now wrap, and a browser test covers it. |
| On some screen sizes, the map on the login page ran behind the app's name. | The map has its own row in the layout, and a browser test checks five screen sizes. |
| Trains on the login page kept using about half of a processor core. | They stop after two trips. Measured use then falls to about 1%. |
| The animation library added about 60 KB of compressed JavaScript. | A small hook, `useFlip.js`, and CSS replaced it. |

### API

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/health` | Server and database status |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications` | List, with optional `search`, `status` and `sort` |
| POST | `/api/applications` | Add an application |
| GET | `/api/applications/summary` | Counts by status |
| GET | `/api/applications/:id` | View an application |
| PATCH | `/api/applications/:id` | Edit an application |
| PATCH | `/api/applications/:id/status` | Change the status and record it |
| DELETE | `/api/applications/:id` | Delete an application |

All `/api/applications` addresses need login. Errors are returned as `{ "message": "...", "fields": { "email": "..." } }`, where `fields` is present only for problems with specific fields.

## Setup

You need:

- [Node.js](https://nodejs.org) 22.12 or newer
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a MongoDB Atlas connection string

1. Clone the repository and open its folder:

   ```
   git clone https://github.com/pushpakborse/InternExpress.git
   cd InternExpress
   ```

2. Install the packages:

   ```
   npm run install:all
   ```

3. Create the settings file:

   ```
   cp server/.env.example server/.env
   ```

4. Generate a secret, then paste it after `JWT_SECRET=` in `server/.env`:

   ```
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

| Setting | Meaning |
|---|---|
| `NODE_ENV` | `development`, or `production` to serve the built frontend as well |
| `PORT` | Port for the API. Keep 5000, because the frontend expects it during development. |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Signs login tokens. At least 32 characters. |
| `TRUSTED_PROXIES` | Number of proxies in front of the server. Keep 0 on your own computer. |

## Run

```
npm run dev
```

Open http://localhost:5173 and create an account.

### Docker deployment

The app is deployed with Docker Compose as two containers:

| Container | What it runs | Access |
|---|---|---|
| `app` | Express, serving the API and the built React frontend | http://localhost:8080 |
| `mongodb` | MongoDB 8, with its data in a Docker volume | Only from the `app` container |

With [Docker](https://www.docker.com/products/docker-desktop/) you need neither Node.js nor a MongoDB installation. Clone the repository and create `server/.env` as described in steps 1, 3 and 4 of the setup. Any long random text works as the secret. Then:

```
docker compose up -d --build
```

Open http://localhost:8080 on the same computer. To use another port, set `APP_PORT`. To check the app and its database, open http://localhost:8080/api/health.

- MongoDB and the app start again by themselves after a crash or a restart of Docker.
- The app waits until the database is ready.
- The data is kept in a Docker volume. `docker compose down` keeps it, and `docker compose down -v` deletes it.

### Production without Docker

Set `NODE_ENV=production` in `server/.env`, then:

```
npm run build
npm start
```

Express now serves both the API and the frontend at http://localhost:5000. A public site must use HTTPS, because the login cookie is only sent over a secure connection.

## Test

MongoDB must be running. The tests use temporary databases and delete them afterwards, so your own data is not touched. To use a different MongoDB server, set `TEST_MONGODB_URI`.

| Command | What it checks |
|---|---|
| `npm test` | API: accounts, sessions, access between users, validation, status history, search, sorting and errors |
| `npm run test:e2e` | The main workflows in a real browser, using the production build |
| `npm run lint` | Likely mistakes in the code |
| `npm run format:check` | Consistent formatting |

Before the first browser test, run `npx playwright install chromium`. To use an installed browser instead, set `PLAYWRIGHT_CHANNEL` to `chrome` or `msedge`.

GitHub Actions runs all of these on every push.

## Known limitations

- The application list has no pages, so it loads everything at once.
- Logging out clears the cookie in that browser, but a copied token would stay valid until it expires after 7 days.
- There is no password reset or email verification.
- Follow-ups are shown in the app only. No reminders are sent.
- Frontend helpers and components have no unit tests of their own. The browser tests cover them as part of each workflow.

## AI development experience

<!-- TODO before submitting: complete each Code0 task, then replace every "To be completed". -->

### Code0

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | Design and security review | To be completed | To be completed | To be completed |
| 2 | Export applications to CSV | To be completed | To be completed | To be completed |
| 3 | Frontend tests | To be completed | To be completed | To be completed |
| 4 | Bug hunt and fix | To be completed | To be completed | To be completed |

### Other AI tools

Claude Code was used to plan and build the initial version of the application, its design and its automated tests.

# SpendIQ

SpendIQ is a full-stack personal finance tracker focused on helping students record income and expenses, plan monthly budgets, and build better money habits. It uses a React single-page application, a Node.js/Express API, and MongoDB for persistent data.

The interface is designed for desktop and mobile, with quick transaction entry, dashboard summaries, savings goals, recurring expenses, challenge check-ins, and spending analytics. The app uses INR as its display currency.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Project structure](#project-structure)
- [Requirements](#requirements)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Deploying on Render](#deploying-on-render)
- [Using the application](#using-the-application)
- [API reference](#api-reference)
- [Data models](#data-models)
- [Security and privacy](#security-and-privacy)
- [Scripts and validation](#scripts-and-validation)
- [Troubleshooting](#troubleshooting)

## Features

### Accounts and authentication

- Register with a unique username and a 4-digit PIN.
- Log in and out using an HTTP-only JWT cookie.
- Check the current session, change the PIN, or permanently delete the account.
- Login attempts are rate-limited.

### Income and expenses

- Record either an expense or income from Quick Add.
- Select an income source or expense category, enter an amount, and optionally add a description.
- Income categories include Pocket Money, Scholarship, Part-time Job, Freelancing, Gift, and Other Income.
- Filter transactions by type or search by description.
- The API also supports filtering by category and date range, updating transactions, and deleting them.

### Dashboard

- See the current month's income and expenses, all-time balance, and monthly budget remaining.
- View a daily spending suggestion based on the remaining budget and days in the month.
- Review recent transactions, category breakdowns, and monthly income/expense trends.
- Open active challenges and record a daily check-in.
- Start Quick Add from the dashboard or use the Add Income shortcut.

### Budgets

- Create an overall monthly expense budget or a budget for a specific expense category.
- Review expenses charged against each budget, the remaining amount, and a progress bar.
- Change the displayed month and remove budgets.
- Saving a budget for the same month and category updates that budget rather than creating a duplicate.

### Savings goals

- Create a goal with a target amount and starting saved amount.
- Add contributions or remove money from a goal.
- See progress toward the target and delete goals.
- Goals are marked completed when the saved amount reaches the target.

### Recurring expenses

- Create and edit repeating bills or subscriptions.
- Choose a category, amount, frequency (weekly, monthly, or yearly), start date, and next due date.
- Pause or resume a recurring expense.
- Mark a payment as paid to create an expense transaction and advance the next due date.
- Delete recurring expenses.

### Challenges

- Join or cancel a challenge.
- Active challenges appear on the dashboard and display progress based on completed daily check-ins.
- After recording an expense, the app offers a check-in prompt when active challenges exist. The user chooses whether that expense corresponds to a completed challenge; progress is not automatically credited.
- Challenge check-ins can also be recorded from the dashboard.
- The challenge catalog is seeded when first requested if the database has no challenges. It includes no-spend, saving, and expense-tracking challenges.

### Analytics and receipts

- View income, expenses, balance, category breakdowns, and monthly trends.
- The API supports receipt image uploads in JPG, PNG, or WEBP format, up to 5 MB per file. Uploaded files are served from `/uploads`.

## Technology

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Axios |
| Charts and icons | Recharts, Lucide React |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs, HTTP-only cookies |
| Validation and uploads | Zod, Multer |

During development, Vite serves the frontend on port `5173` and proxies `/api` and `/uploads` requests to the backend on port `5000`.

## Project structure

```text
SPENDIQ/
|-- README.md
|-- .gitignore
|-- backend/
|   |-- models.js       Mongoose schemas and indexes
|   |-- server.js       Express setup, API routes, and default data seeding
|   |-- package.json    Backend scripts and dependencies
|   |-- .env            Local environment variables (create this file)
|   |-- uploads/        Receipt files; created by the backend as needed
|-- frontend/
    |-- index.html      Vite HTML entry point
    |-- vite.config.js  React plugin, dev server, and API proxy
    |-- package.json    Frontend scripts and dependencies
    |-- src/
        |-- main.jsx    React application entry point
        |-- App.jsx     Routes, screens, and application interactions
        |-- styles.css  Responsive interface styles
```

The backend creates the `uploads` directory at runtime. Start the backend with the `backend` directory as the working directory so uploads are stored there.

## Requirements

- Node.js 20.19+ or 22.12+ and npm.
- A MongoDB database:
  - Local MongoDB Community Server, or
  - A MongoDB Atlas cluster with a database user and network access configured.

## Local setup

### 1. Configure MongoDB

Create `backend/.env` using the variables in [Environment variables](#environment-variables). For local MongoDB, make sure the MongoDB service is running before starting the API.

For Atlas, use the cluster connection string for `MONGO_URI`, create a database user, and allow your development machine's IP address in Atlas Network Access. Do not commit or share the `.env` file.

### 2. Install backend dependencies

In PowerShell:

```powershell
cd backend
npm install
```

### 3. Start the backend

Keep this terminal open:

```powershell
npm run dev
```

The backend listens on port `5000` by default. It connects to MongoDB, seeds default categories if needed, and then starts the API.

To run without Node's watch mode:

```powershell
npm start
```

### 4. Install and start the frontend

Open a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173> in a browser. Keep both terminals running while using the application.

## Environment variables

Create a private file at `backend/.env`. Example values for a local MongoDB instance:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/spendiq
JWT_SECRET=replace-this-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | Port used by the Express API | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/spendiq` |
| `JWT_SECRET` | Secret used to sign session tokens | Development-only fallback; set your own value |
| `CLIENT_URL` | Allowed frontend origin for credentialed CORS | `http://localhost:5173` |
| `NODE_ENV` | Runtime environment; production enables secure cookies | Unset |

Generate a random secret locally with Node.js:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

If a MongoDB password contains reserved URL characters, URL-encode those characters in the connection string. Never paste database credentials or JWT secrets into source files, screenshots, issue trackers, or chat.

## Deploying on Render

Deploy the API and frontend as separate Render services. Create a MongoDB Atlas database first. Render's local filesystem is ephemeral, so uploaded receipt files may be lost when the service restarts unless you attach persistent storage or use external object storage.

### 1. Deploy the API

Create a **Web Service** connected to this repository with:

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Add these environment variables in the Render dashboard:

| Key | Value |
| --- | --- |
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A strong, randomly generated secret |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | The deployed frontend's HTTPS origin (set after step 2) |

Render provides `PORT`; do not hard-code it. Once deployed, opening the API service URL should return `{"message":"SpendIQ API is running"}`.

### 2. Deploy the frontend

Create a **Static Site** connected to the same repository with:

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| `VITE_API_URL` | The API service's HTTPS URL from step 1 (for example, `https://spendiqw.onrender.com`) |

Add a rewrite rule from `/*` to `/index.html` so React Router routes work when opened directly. Set the API service's `CLIENT_URL` to the frontend's exact HTTPS origin and redeploy the API.

The API uses credentialed CORS and secure cookies in production. Keep `VITE_API_URL` pointed at the API service and `CLIENT_URL` set to the frontend origin; both must use HTTPS. Do not put database credentials or `JWT_SECRET` in frontend variables.

## Using the application

1. Register with a username and matching 4-digit PIN, then log in.
2. Choose Quick Add for transaction entry or open the full dashboard.
3. Use the Expense/Income switch to record spending or money received. Choose a matching seeded category, such as Pocket Money for income.
4. Open the dashboard to review balances and monthly activity, or navigate to Budgets, Savings Goals, Recurring Expenses, Challenges, Analytics, and Settings.
5. Join a challenge from Challenges. Check in from the dashboard or respond to the prompt after recording an expense.

Main application routes:

| Route | Screen |
| --- | --- |
| `/login` | Register or log in |
| `/choose` | Choose Quick Add or the full dashboard |
| `/quick` | Add an expense |
| `/quick?type=income` | Add income |
| `/dashboard` | Financial overview and active challenges |
| `/transactions` | Search and filter transactions |
| `/budgets` | Monthly overall and category budgets |
| `/goals` | Savings goals |
| `/recurring` | Recurring expenses |
| `/challenges` | Challenge catalog and join/cancel actions |
| `/analytics` | Financial charts and breakdowns |
| `/settings` | Account settings |

## API reference

All paths below are prefixed with `/api`. User-data endpoints require a valid session cookie; the authentication middleware also accepts a Bearer token. Requests and responses use JSON except receipt uploads, which use multipart form data.

### Authentication

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Create an account with `username`, `pin`, and `confirmPin` |
| `POST` | `/auth/login` | Start a session with `username` and `pin` |
| `POST` | `/auth/logout` | Clear the session cookie |
| `GET` | `/auth/me` | Get the current user |
| `PUT` | `/auth/change-pin` | Change PIN with `oldPin`, `pin`, and `confirmPin` |
| `DELETE` | `/auth/account` | Permanently delete the account and its user-owned data; requires `pin` |

Usernames are 3-20 letters, digits, or underscores. PINs must contain exactly four digits.

### Categories and transactions

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/categories` | List default and current-user categories |
| `POST` | `/categories` | Create a category with `name` and `type` (`income` or `expense`) |
| `GET` | `/transactions` | List transactions; optional query parameters: `type`, `categoryId`, `search`, `from`, `to`, `sort` |
| `POST` | `/transactions` | Create a transaction |
| `PUT` | `/transactions/:id` | Update a transaction owned by the current user |
| `DELETE` | `/transactions/:id` | Delete a transaction owned by the current user |
| `POST` | `/transactions/:id/receipt` | Upload a `receipt` image (JPG, PNG, or WEBP; maximum 5 MB) |

Transaction creation requires `type`, positive `amount`, `categoryId`, `paymentMethod`, and `transactionDate`. `description` is optional. Supported payment methods are Cash, UPI, Debit Card, Credit Card, Bank Transfer, and Other. The category must be a default category or belong to the current user.

### Budgets and goals

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/budgets?month=MM&year=YYYY` | List budgets for a month; defaults to the current month |
| `POST` | `/budgets` | Create or update a budget with `amount`, `month`, `year`, and optional/null `categoryId` |
| `DELETE` | `/budgets/:id` | Delete an owned budget |
| `GET` | `/goals` | List the current user's savings goals |
| `POST` | `/goals` | Create a goal with `name`, `targetAmount`, optional `savedAmount`, `deadline`, and `description` |
| `PUT` | `/goals/:id` | Update an owned goal |
| `POST` | `/goals/:id/contributions` | Add or withdraw an `amount`; `mode` is `add` or `withdraw` |
| `DELETE` | `/goals/:id` | Delete an owned goal |

Budgets are unique per user, month, year, and category. A `null` category represents an overall expense budget.

### Recurring expenses

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/recurring` | List recurring expenses |
| `POST` | `/recurring` | Create an item with `name`, `amount`, `categoryId`, `frequency`, `startDate`, and `nextDueDate` |
| `PUT` | `/recurring/:id` | Update an item or its `isActive` pause state |
| `POST` | `/recurring/:id/mark-paid` | Record the next scheduled payment as an expense and advance its due date |
| `DELETE` | `/recurring/:id` | Delete an owned item |

`frequency` is `weekly`, `monthly`, or `yearly`. `description` is optional.

### Challenges and analytics

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/challenges` | List the challenge catalog; seeds defaults if the catalog is empty |
| `POST` | `/challenges/:id/join` | Join a challenge |
| `GET` | `/user-challenges` | List the current user's challenge participations |
| `PUT` | `/user-challenges/:id/progress` | Record a daily `completed` check-in or update `progress`/`status` |
| `GET` | `/dashboard/summary` | Return current-month totals, all-time balance, budget remaining, daily limit, and recent transactions |
| `GET` | `/analytics/overview` | Return income, expenses, balance, average daily expenses, and transactions |
| `GET` | `/analytics/category-breakdown` | Return expense totals grouped by category |
| `GET` | `/analytics/monthly-trends` | Return income and expense totals grouped by month |

Challenge statuses are `active`, `completed`, and `abandoned`. Check-ins are self-reported by the user.

## Data models

The backend defines the following Mongoose models in `backend/models.js`:

- **User:** normalized unique username and bcrypt-hashed PIN.
- **Category:** income or expense category, either shared as a default or owned by a user.
- **Transaction:** owner, income/expense type, amount, category, payment method, date, and optional receipt metadata.
- **Budget:** owner, amount, category (or overall/null), month, and year.
- **SavingsGoal:** owner, name, target and saved amounts, optional deadline and description, and status.
- **RecurringExpense:** owner, name, amount, expense category, frequency, start date, next due date, and active/paused state.
- **Challenge:** shared challenge title, description, type, duration, and optional target amount.
- **UserChallenge:** user participation, date range, progress, status, and daily check-in entries.

Timestamps are enabled for the schemas. User-owned data is queried by the authenticated user's ID.

## Security and privacy

- PINs are hashed with bcrypt; the raw PIN is not stored.
- Session JWTs are set as HTTP-only, SameSite=Lax cookies with a seven-day lifetime. The `Secure` cookie flag is enabled when `NODE_ENV=production`.
- Login is limited to 10 attempts per 15-minute window.
- Request bodies are validated with Zod, and user-owned records are scoped to the current user.
- Keep `.env` private. The repository `.gitignore` excludes environment files, dependencies, frontend build output, and uploaded files.
- The backend has a development-only JWT secret fallback. Set a strong `JWT_SECRET` before deploying.
- Production deployment requires HTTPS, production database credentials and access rules, a production `CLIENT_URL`, and a same-origin setup or reverse proxy for the frontend/API.

## Scripts and validation

Run commands from the relevant project directory.

### Backend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run `server.js` with Node watch mode |
| `npm start` | Run the API without watch mode |

### Frontend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production frontend build in `frontend/dist` |
| `npm run preview` | Preview the production build locally |

There is currently no automated test script configured. Basic validation commands are:

```powershell
cd frontend
npm run build

cd ../backend
node --check server.js
```

## Troubleshooting

### `MongoDB connection failed: connect ECONNREFUSED 127.0.0.1:27017`

The backend is using a local MongoDB URI, but no MongoDB server is accepting connections on port `27017`. Start the local MongoDB service, or set `MONGO_URI` to a reachable Atlas connection string and configure the Atlas database user and IP access list.

### The frontend cannot reach `/api`

Start the backend on port `5000` and the frontend on port `5173`. The Vite development proxy is defined in `frontend/vite.config.js`. If you change ports or the frontend origin, update the relevant proxy and `CLIENT_URL` settings.

### Login repeatedly returns an authentication error

Check that the API is connected to MongoDB, use the same host (`localhost` or `127.0.0.1`) consistently in the browser, and make sure cookies are enabled. The development API must allow the frontend origin specified by `CLIENT_URL`.

### Port already in use

Stop the existing process using the port or change `PORT` for the backend. If the Vite port changes, update the backend `CLIENT_URL` and Vite proxy configuration accordingly.

# ALLYouNeedJournal

Trading journal application built with React, TypeScript, Vite, Material UI, Chart.js, and Firebase.

## Features

- Firebase Authentication with Google login, email login, registration, and password reset
- Overview page with a monthly calendar and per-day trade amounts
- Journal page with a popup form for trade entry, ratings, and custom columns
- Dashboard page with widget-based analytics charts
- Checklist page for trader routines
- Firestore-backed storage for trades and checklist items
## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file from `.env.example` and fill in your Firebase web app values.

3. In Firebase Console, enable:

- Authentication
- Google provider
- Email/Password provider
- Firestore Database

4. Run the development server:

```bash
npm run dev
```

## Build

```bash
npm run build
```

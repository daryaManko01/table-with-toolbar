# User Management System

A full-stack user management application built with React, Node.js, Express, and PostgreSQL. The application provides user authentication, registration, email verification, and an admin interface for managing users.

## Features

- **Authentication** — user registration and login.
- **Password security** — passwords are hashed using bcrypt.
- **Email verification** — users receive an email with a verification link after registration.
- **Session-based authentication** — user sessions are managed using Express Session.
- **User management** — view and manage registered users in a table.
- **Bulk actions** — select multiple users to block, unblock, or delete them.
- **Select all** — select or deselect all users at once.
- **User filtering and sorting** — users are sorted by their last login time.
- **Responsive UI** — interface adapts to different screen sizes.
- **Notifications** — feedback messages for user actions.

## Tech Stack

### Frontend
- React
- JavaScript
- Vite
- React Bootstrap
- Bootstrap Icons
- CSS

### Backend
- Node.js
- Express.js
- PostgreSQL
- `pg`
- bcryptjs
- express-session
- Nodemailer
- CORS
- dotenv

## Project Structure

```text
table-with-toolbar/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── App.jsx
│   └── main.jsx
├── server/
│   ├── server.js
│   ├── package.json
│   └── .env
├── .env
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:
- Node.js
- npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/daryaManko01/table-with-toolbar.git
cd table-with-toolbar
```

### 2. Configure the frontend

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:3000
```

### 3. Configure the backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_session_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
SERVER_URL=http://localhost:3000
CLIENT_URL=http://localhost:5173
```

Replace the example values with your own configuration.

### 4. Start the backend

From the `server` directory:

```bash
npm start
```

The backend will run on:

```text
http://localhost:3000
```

### 5. Start the frontend

Open another terminal window, navigate to the project root, and run:

```bash
npm install
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API URL used by the frontend |
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Secret key used to sign session cookies |
| `EMAIL_USER` | Email address used to send verification emails |
| `EMAIL_PASS` | Email application password |
| `SERVER_URL` | Public backend URL used in verification links |
| `CLIENT_URL` | Frontend URL allowed by CORS |
| `NODE_ENV` | Application environment (`production` in deployment) |

**Important:** Never commit `.env` files or expose credentials in the repository.

## Deployment

The application is deployed using [Render](https://render.com/).

- **Frontend:** Render Static Site
- **Backend:** Render Web Service
- **Database:** PostgreSQL hosted on Neon

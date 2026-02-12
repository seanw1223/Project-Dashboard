# Project Dashboard (Full Stack)

A full-stack project management dashboard built with Node.js, Express, PostgreSQL, and React (Vite), featuring JWT authentication and secure nested task architecture.

This application allows users to register, log in, create projects, manage tasks, and securely manage their account.

## Screenshots

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Project View
![Project View](./screenshots/project.png)

---

## Features

### Authentication
- Register new user
- Login existing user
- JWT-based authentication
- Protected routes
- Logout
- Delete account

### Projects
- Create project
- View all projects for authenticated user
- View single project
- Update project
- Delete project (with confirmation)

### Tasks (Nested Under Projects)
- Create task
- View tasks for a project
- Update task status (`pending`, `in progress`, `done`)
- Delete task (with confirmation)

### User Experience Improvements
- Confirm dialogs before destructive actions
- Buttons disabled during async requests
- Inline loading states ("Creating...", "Adding...")
- Status badge color coding
- Hover effects
- Clean custom styling (no UI frameworks)

---

## Architectural Decisions

- JWT-based stateless authentication for secure API access
- Nested RESTful routing for tasks under projects
- PostgreSQL relational schema with foreign key constraints
- `ON DELETE CASCADE` to maintain data integrity
- UX safeguards for destructive actions
- Disabled buttons during async requests to prevent duplicate writes

---

## Tech Stack

### Backend
- Node.js
- Express
- PostgreSQL
- jsonwebtoken
- bcrypt

### Frontend
- React (Vite)
- React Router
- Custom CSS

---

## Project Structure

```
project-dashboard/
│
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   └── tasks.js
│   ├── middleware/
│   │   └── auth.js
│   ├── db.js
│   ├── package.json
│   └── .env (not committed)
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## Database Tables

### users
- id (primary key)
- username (unique)
- email (unique)
- password_hash
- created_at

### projects
- id (primary key)
- user_id (foreign key → users.id)
- name
- description
- created_at

### tasks
- id (primary key)
- project_id (foreign key → projects.id)
- title
- description
- status
- created_at

Foreign keys use `ON DELETE CASCADE` to maintain data integrity.

---

## Environment Setup (Backend)

1. Navigate to the backend folder:

   ```
   cd backend
   ```

2. Copy the example environment file:

   ```
   cp .env.example .env
   ```

3. Open `.env` and replace the placeholder values with your actual database credentials and JWT secret.

Example `.env` structure:

```
PORT=5001
JWT_SECRET=your_secret_here

DB_USER=postgres
DB_HOST=localhost
DB_NAME=project_dashboard
DB_PASSWORD=your_password_here
DB_PORT=5434
```

⚠️ Never commit your `.env` file.

---

## Running the Project Locally

### Start Backend

1. Navigate to backend folder:

   ```
   cd backend
   ```

2. Install dependencies:

   ```
   npm install
   ```

3. Start the server:

   ```
   npm run dev
   ```

Backend runs on:
http://localhost:5001

---

### Start Frontend

1. Navigate to client folder:

   ```
   cd client
   ```

2. Install dependencies:

   ```
   npm install
   ```

3. Start development server:

   ```
   npm run dev
   ```

Frontend runs on:
http://localhost:5173

---

## Current Status

- Authentication complete
- Project CRUD complete
- Task CRUD complete
- Account deletion implemented
- Protected routes working
- UX safety improvements added

---

## Planned Improvements

- Dashboard analytics summary
- Project completion progress bars
- Task filtering
- Inline editing
- Replace confirm dialogs with custom modal
- Charts and visual analytics
- Production deployment

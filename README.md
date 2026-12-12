# StudyFlow — Student Study Planner (MERN Stack)

A full-stack **Student Study Planner** built with **React.js (Vite)**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**, converted directly from the `student_study_planner` relational SQL schema.

## Schema Mapping (SQL → MongoDB)

| MySQL Table | MongoDB Collection / Model | Key Fields |
|---|---|---|
| `users` | `User` (`users`) | `name`, `email` (unique), `passwordHash`, `createdAt` |
| `study_tasks` | `StudyTask` (`studytasks`) | `userId`, `subject`, `topic`, `studyDate`, `startTime`, `endTime`, `notes`, `status` (`pending` \| `completed`) |
| `assignments` | `Assignment` (`assignments`) | `userId`, `subject`, `title`, `description`, `dueDate`, `status` (`pending` \| `submitted` \| `completed`) |
| `exams` | `Exam` (`exams`) | `userId`, `subject`, `examDate`, `startTime`, `venue`, `notes` |
| `todos` | `Todo` (`todos`) | `userId`, `title`, `dueDate`, `priority` (`low` \| `medium` \| `high`), `isCompleted` |

## Project Structure

```text
student-study-planner/
├── server/                 # Express.js + Mongoose REST API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/api.test.js
│   └── .env.example
├── client/                 # React.js (Vite) Frontend
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   └── vite.config.js
└── package.json
```

## API Endpoints

- `POST /api/auth/register` — Create student account and receive JWT
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current signed-in student
- `POST /api/auth/seed-sample` — Load sample study sessions, assignments, exams, and to-dos
- `GET /api/dashboard` — Aggregated counts and today's items
- `GET | POST /api/study-tasks`, `PUT | DELETE /api/study-tasks/:id`, `PATCH /api/study-tasks/:id/status`
- `GET | POST /api/assignments`, `PUT | DELETE /api/assignments/:id`, `PATCH /api/assignments/:id/status`
- `GET | POST /api/exams`, `PUT | DELETE /api/exams/:id`
- `GET | POST /api/todos`, `PUT | DELETE /api/todos/:id`, `PATCH /api/todos/:id/toggle`
- `POST /api/learning/ai-coach` — AI Study Coach, Flashcards & 90-Min Plan (`GEMINI_API_KEY` or built-in engine)
- `GET /api/learning/concept`, `/api/learning/books`, `/api/learning/videos` — Wikipedia, Dictionary, Open Library & YouTube (`YOUTUBE_API_KEY`)
- `GET /api/system/status` — Live MongoDB status, collection counts & API integrations overview

## Setup & Running Locally

### 1. Install dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables
Edit `server/.env` (created from `server/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/student_study_planner
JWT_SECRET=your_secret_key
CLIENT_ORIGIN=http://localhost:5173
```
*(Optional: if you don't have local MongoDB installed yet, set `USE_IN_MEMORY_DB=true` in `server/.env` for ephemeral testing.)*

### 3. Run backend & frontend
```bash
# Terminal 1 (API on http://localhost:5000)
npm --prefix server run dev

# Terminal 2 (React UI on http://localhost:5173)
npm --prefix client run dev
```

### 4. Run automated API tests
```bash
npm --prefix server test
```

## Live Deployment Guide (Rubric Criterion 6 — Single-URL Render Deploy)

1. **Database (MongoDB Atlas):** Create a free M0 cluster on MongoDB Atlas, add Network Access `0.0.0.0/0`, and copy the `mongodb+srv://...` connection string.
2. **Push to GitHub:** Initialize git (`git init`, `git add .`, `git commit -m "Initial StudyFlow MERN app"`) and push the repository to your GitHub account.
3. **Full-Stack Hosting on Render (Frontend + Backend on one URL):**
   - Go to [Render Dashboard](https://dashboard.render.com/) → **New +** → **Blueprint** (or **Web Service**) and select your GitHub repository.
   - Render automatically detects [render.yaml](render.yaml) (`buildCommand: npm run build:render`, `startCommand: npm run start:render`, `SERVE_CLIENT=true`).
   - Enter your `MONGO_URI` (from MongoDB Atlas) when prompted and click **Deploy**.
   - *(Optional)* If you prefer hosting the frontend separately on Vercel, deploy `client/` with [client/vercel.json](client/vercel.json) and set `VITE_API_URL` to your Render service URL.

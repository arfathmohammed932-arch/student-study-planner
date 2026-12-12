# ATRIA INSTITUTE OF TECHNOLOGY
**(AN AUTONOMOUS INSTITUTION) • BENGALURU**

## ACTIVITY-BASED ASSESSMENT

- **Mini Project Title:** StudyFlow – Smart Student Study Planner Management System
- **Course / Subject:** React and Node JS Lab (BRALB507)
- **Submitted by:** MOHAMMED ARFATH (`1AT24CS118`)
- **Semester / Section:** V SEM / CSE B
- **Under the Guidance of:** Prof. Pallavi U
- **Department:** Department of Computer Science Engineering
- **Academic Year:** 2026-27

---

## 1. Problem Statement
Students managing semester coursework using manual or fragmented tools face several challenges:
- Lack of a centralized platform to coordinate daily study sessions, assignments, exams, and to-dos.
- Difficulty tracking assignment status across pending, submitted, and completed stages.
- Missed deadlines and poor exam preparation due to missing countdown visibility.
- Time-consuming manual timetables on paper or disconnected spreadsheets.
- No integrated subject progress analytics or built-in focus timer to measure study completion.
- Lack of quick access to concept summaries, textbooks, and study guides inside the planner.

---

## 2. Introduction
**StudyFlow – Student Study Planner** is a full-stack MERN web application built with **React.js**, **Node.js**, **Express.js**, and **MongoDB**. Modeled directly from the `student_study_planner` schema (`users`, `study_tasks`, `assignments`, `exams`, `todos`), it provides JWT-secured student accounts, an executive Dashboard with subject progress bars and a Pomodoro Focus Timer, full CRUD across all four academic modules, a Learning Hub powered by Gemini AI / Wikipedia / Open Library / YouTube / Dictionary APIs, and a System & MongoDB monitor view.

---

## 3. Objectives, Scope & Advantages

### Objectives
1. Provide a centralized MERN platform for daily study sessions, assignments, exams, and to-dos.
2. Implement secure registration and login using JWT and `bcryptjs`.
3. Map SQL tables into indexed MongoDB collections via Mongoose ODM.
4. Support full CRUD with strict user ownership isolation.
5. Display live KPIs, subject completion bars, and exam countdown badges.
6. Integrate a Pomodoro focus timer on the Dashboard.
7. Provide search and filtering across subjects, dates, statuses, and priorities.
8. Include a Learning Hub powered by AI Study Coach and academic APIs.
9. Expose live MongoDB telemetry and API documentation in System & DB view.
10. Ensure responsive usability across desktop, tablet, and mobile devices.

### Scope & Advantages
- **Scope:** Auth & sample data seeding, Study Planner with time validation, Assignment lifecycle tracking, Exam countdowns & venues, Priority To-Do checklist, Learning Hub, and Live System Monitor.
- **Advantages:** Eliminates manual timetables, provides real-time workload visibility, improves focus, and ensures persistent multi-device storage in MongoDB.

---

## 4. Existing System vs. Proposed System

| Existing Manual Process | StudyFlow (Proposed MERN System) |
|---|---|
| Paper timetables and scattered notes | Centralized React web dashboard |
| Static unsearchable records | MongoDB NoSQL database with indexed queries |
| No deadline or exam countdown alerts | Automatic overdue badges & exam countdowns |
| No subject completion tracking | Live subject progress bars & KPI summary |
| Disconnected study tools | Integrated Pomodoro timer & AI/API Learning Hub |
| Difficult edits and status updates | Instant status toggles, modals & CRUD APIs |

---

## 5. Technologies Used
- **Frontend:** HTML5, CSS3 (Midnight Slate & Academic Teal theme), JavaScript (ES6+), React.js 18, Vite 5, React Router 6, Lucide Icons
- **Backend:** Node.js, Express.js 4, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database:** MongoDB (Local / MongoDB Atlas) + Mongoose 8
- **Learning APIs:** Google Gemini API (`GEMINI_API_KEY`), YouTube Data API v3 (`YOUTUBE_API_KEY`), Wikipedia REST API, Open Library API, Free Dictionary API
- **Tools:** Visual Studio Code, MongoDB Compass, Node Test Runner + Supertest, Vercel & Render

---

## 6. System Requirements
- **Hardware:** Intel i3+, 4 GB RAM, 10 GB storage, Standard display, Internet connection.
- **Software:** Windows/Linux/macOS, Node.js 18+, React.js 18, Express.js 4, MongoDB, VS Code, Chrome/Edge.

---

## 7. System Architecture & Modules
- **Architecture:** React Client ↔ REST JSON + JWT ↔ Node.js/Express Server ↔ Mongoose ODM ↔ MongoDB (`student_study_planner`) + External Learning APIs.
- **Modules:** Authentication, Dashboard & Pomodoro Timer, Study Planner, Assignments, Exams, To-Do List, Learning Hub, and System & MongoDB Monitor.

---

## 8. Database Design
- `users`: `_id`, `name`, `email` (unique), `passwordHash`, `createdAt`
- `studytasks`: `_id`, `userId`, `subject`, `topic`, `studyDate`, `startTime`, `endTime`, `notes`, `status` (`pending | completed`)
- `assignments`: `_id`, `userId`, `subject`, `title`, `description`, `dueDate`, `status` (`pending | submitted | completed`)
- `exams`: `_id`, `userId`, `subject`, `examDate`, `startTime`, `venue`, `notes`
- `todos`: `_id`, `userId`, `title`, `dueDate`, `priority` (`low | medium | high`), `isCompleted`

---

## 9. Testing, Results, Conclusion & References
- **Testing:** Automated backend suite (`node --test` + `supertest` + `mongodb-memory-server`) and Vite production build (`vite build`).
- **References:** React (`react.dev`), Node.js (`nodejs.org`), Express.js (`expressjs.com`), MongoDB (`mongodb.com/docs`), Google Gemini API (`ai.google.dev`), Open Library (`openlibrary.org`), MDN (`developer.mozilla.org`).

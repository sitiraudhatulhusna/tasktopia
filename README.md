Tasktopia – Student Task Web App
SSE3308 · Siti Raudhatul Husna binti Mohd Tarmizi

Live site: https://tasktopia-gules.vercel.app
Source code: https://github.com/sitiraudhatulhusna/tasktopia 

About
Tasktopia is a task planner for university students. It keeps all your assignments, labs, quizzes and exams in one place, organised by course, so you never miss a deadline.

Features

Dashboard: today's tasks, upcoming deadlines, weekly progress chart and daily goal.
Task management: add, edit, complete and delete tasks with due dates, priority, notes and subtasks.
List and board view: see tasks by deadline, or drag them between To do, In progress and Done.
Courses: group tasks by subject and track each course's progress.
Calendar: every deadline on a monthly calendar.
Exam countdown: a live countdown to your next exam.
Focus timer: a Pomodoro study timer that records study time.
Streaks and achievements: a daily streak and badges to stay motivated.
Reminders: a bell for overdue and due-soon tasks.
Dark mode, and a layout that works on phone, tablet and desktop.
Private and secure: each student can only see and change their own tasks.

Tech stack
React (Vite) frontend hosted on Vercel; Supabase for the backend: Auth, Postgres database, Realtime and Edge Functions.

How the backend works together

Authentication: students register and log in with Supabase Auth, which gives each one a verified user ID and access token.
Database: tasks are stored in Postgres with each student's user_id. A Row Level Security policy (auth.uid() = user_id) means students can only read their own tasks, and Realtime updates the dashboard instantly.
Edge Functions: every create, toggle and delete goes through a server function. It verifies the token, validates the input, and checks the task belongs to the caller before saving. The browser cannot write to the database directly.
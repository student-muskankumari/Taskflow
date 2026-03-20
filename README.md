# TaskFlow – Task Management App

TaskFlow is a full-stack task management application built using modern web technologies like Next.js, TypeScript, and Tailwind CSS.

It allows users to:

* Create tasks
* Edit tasks
* Delete tasks
* Mark tasks as complete
* Search and filter tasks

This project is designed with clean architecture and good coding practices, making it a great learning and portfolio project.

---

## Features

* User Authentication (Login and Register)
* Task Management (Create, Read, Update, Delete)
* Search and Filter tasks
* Fast UI with optimistic updates
* Dark Mode support
* Fully responsive design
* Error handling and loading states

---

## Tech Stack

* Framework: Next.js 14 (App Router)
* Language: TypeScript
* Styling: Tailwind CSS
* State Management: React Query (TanStack Query)
* API Calls: Axios

---

## Project Structure

```
taskflow/
├── app/
├── components/
├── hooks/
├── lib/
├── types/
```

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/student-muskankumari/Taskflow.git
cd taskflow
```

---

### 2. Install dependencies

```bash
npm install
```

---

### 3. Setup environment variables

Create a file named `.env.local` and add:

```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

---

### 4. Run the application

```bash
npm run dev
```

Open in browser:
http://localhost:3000

---

## Demo Login

Email: [demo@taskflow.io](mailto:demo@taskflow.io)
Password: Demo1234!

---

## How It Works

* The app uses Next.js API routes as the backend
* Authentication is handled using tokens
* Tasks are managed through API calls
* React Query is used for data fetching and caching
* UI updates instantly using optimistic updates

---

## API Overview

### Auth APIs

* POST /api/auth/register
* POST /api/auth/login
* POST /api/auth/refresh
* POST /api/auth/logout

### Task APIs

* GET /api/tasks
* POST /api/tasks
* PATCH /api/tasks/:id
* DELETE /api/tasks/:id
* PATCH /api/tasks/:id/toggle

---

## Future Improvements

* Add priority and due dates
* Drag and drop tasks
* Connect real database
* Deploy on Vercel

---

## Author

Muskan Kumari
https://github.com/student-muskankumari


# Student Management System (Express + MongoDB + React)

A simple full-stack Student Management System with separate **Backend** (Node.js + Express + MongoDB) and **Frontend** (React + Vite) folders.

## Folder Structure

```text
Student_Management_System/
├── Backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection (Mongoose)
│   ├── middleware/
│   │   └── auth.js             # JWT verification & admin role check
│   ├── models/
│   │   ├── Student.js          # Student schema
│   │   └── User.js             # User schema
│   ├── routes/
│   │   ├── authRoutes.js       # /api/auth/register & /api/auth/login
│   │   └── studentRoutes.js    # /api/students CRUD, filter & sort
│   ├── .env                    # PORT, JWT_SECRET, MONGO_URI
│   ├── package.json
│   └── server.js               # Express entry point
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthForm.jsx    # Login & Register page
│   │   │   └── Dashboard.jsx   # Student table, filters & CRUD UI
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## How to Run

1. **Make sure MongoDB is running** locally (`mongodb://127.0.0.1:27017/student_management`), or update `MONGO_URI` inside `Backend/.env` with your MongoDB Atlas URI.

2. **Terminal 1 — Start the Backend:**
   ```bash
   cd Backend
   npm start
   ```
   Backend runs at `http://localhost:5000`.

3. **Terminal 2 — Start the Frontend:**
   ```bash
   cd Frontend
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.

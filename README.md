# 📋 Personal Task Manager — Backend API

A production-ready REST API for managing personal tasks, built with **Node.js**, **Express.js**, and **MongoDB Atlas**.

---

## 📁 Project Structure

```
Personal_Task_Manager_JN1/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Register, Login, GetMe
│   └── taskController.js      # Full CRUD + Stats
├── middleware/
│   ├── authMiddleware.js      # JWT protect middleware
│   └── errorMiddleware.js     # Validation error handler
├── models/
│   ├── User.js                # User schema + bcrypt
│   └── Task.js                # Task schema
├── routes/
│   ├── authRoutes.js          # /api/auth/*
│   └── taskRoutes.js          # /api/tasks/*
├── .env                       # Environment variables
├── .gitignore
├── package.json
└── server.js                  # App entry point
```

---

## ⚙️ Environment Variables (`.env`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://devtest:devtest11@cluster0.mvgjc1f.mongodb.net/personal_task_manager?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_in_production_2024
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

> ⚠️ **Never commit `.env` to version control.** Always change `JWT_SECRET` before deploying to production.

---

## 🚀 Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server (with auto-restart)
npm run dev

# 3. Start production server
npm start
```

Server runs at: **http://localhost:5000**

---

## 🔐 Authentication API — `/api/auth`

### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secret123"
}
```

### Get Profile (Protected)
```
GET /api/auth/me
Authorization: Bearer <your_jwt_token>
```

---

## ✅ Tasks API — `/api/tasks`

> All task endpoints require `Authorization: Bearer <token>` header.

### Create Task
```
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Finish project report",
  "description": "Complete the Q4 summary report",
  "category": "Work",
  "status": "Pending",
  "dueDate": "2024-12-31"
}
```

### Get All Tasks (with optional filters)
```
GET /api/tasks
GET /api/tasks?status=Pending
GET /api/tasks?category=Work
GET /api/tasks?status=Pending&category=Urgent
GET /api/tasks?sortBy=createdAt&order=asc
Authorization: Bearer <token>
```

### Get Single Task
```
GET /api/tasks/:id
Authorization: Bearer <token>
```

### Update Task
```
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "Completed",
  "title": "Updated title"
}
```

### Delete Task
```
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

### Task Statistics
```
GET /api/tasks/stats
Authorization: Bearer <token>
```

---

## 📊 Task Model Fields

| Field         | Type     | Values                        | Default    |
|---------------|----------|-------------------------------|------------|
| `title`       | String   | 3–100 chars                   | required   |
| `description` | String   | max 500 chars                 | `""`       |
| `category`    | String   | `Personal`, `Work`, `Urgent`  | `Personal` |
| `status`      | String   | `Pending`, `Completed`        | `Pending`  |
| `dueDate`     | Date     | ISO 8601                      | `null`     |
| `user`        | ObjectId | Reference to User             | required   |
| `createdAt`   | Date     | Auto                          | —          |
| `updatedAt`   | Date     | Auto                          | —          |

---

## 🔒 Security Features

- **Password Hashing** — bcryptjs with salt rounds of 12
- **JWT Authentication** — tokens expire in 7 days
- **Ownership Checks** — users can only access/modify their own tasks
- **Input Validation** — express-validator on all POST/PUT routes
- **JSON Body Limit** — capped at 10kb to prevent payload attacks
- **Password Never Returned** — `select: false` on User schema

---

## 📡 HTTP Status Codes Used

| Code | Meaning                        |
|------|--------------------------------|
| 200  | Success                        |
| 201  | Created                        |
| 400  | Bad Request / Invalid ID       |
| 401  | Unauthorized (no/invalid token)|
| 403  | Forbidden (not your resource)  |
| 404  | Not Found                      |
| 409  | Conflict (email already exists)|
| 422  | Validation Error               |
| 500  | Internal Server Error          |

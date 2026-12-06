<<<<<<< HEAD
# TaskFlow — MongoDB To-Do List (Full Stack)

A full-stack To-Do List app using React + Vite, Node.js, Express, MongoDB/Mongoose, and Axios.

## Features
- Create, read, update, and delete tasks
- Mark tasks complete/incomplete
- Search by title or description
- Filter all, pending, and completed tasks
- Priority and due date fields
- Input validation, centralized error handling, loading and error states
- MongoDB persistence

## Requirements
- Node.js 18+
- npm
- MongoDB Atlas account OR local MongoDB server

## 1. Configure MongoDB
Create a MongoDB database (Atlas or local). For Atlas:
1. Create a free cluster.
2. Create a database user and password.
3. Allow your current IP in Network Access (for local development you may temporarily allow `0.0.0.0/0`; restrict it for production).
4. Copy the Node.js connection string.

Create `backend/.env` by copying `.env.example`, then set:
```env
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/todo_app?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```
Replace placeholders. Do not commit `.env` or share your database password.

## 2. Run backend
```bash
cd backend
npm install
npm run dev
```
Health endpoint: http://localhost:5000/api/health

## 3. Run frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Copy `frontend/.env.example` to `frontend/.env` (defaults to `http://localhost:5000/api`) and run:
```bash
npm run dev
```
Open http://localhost:5173

## API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks; optional `?search=word&status=pending` |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update task fields |
| PATCH | `/api/tasks/:id/toggle` | Toggle completion |
| DELETE | `/api/tasks/:id` | Delete a task |

### Create request
```json
{
  "title": "Complete Assignment",
  "description": "Implement REST APIs",
  "priority": "high",
  "dueDate": "2026-12-10"
}
```

### Example success response
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "MongoDB-generated-id",
    "title": "Complete Assignment",
    "description": "Implement REST APIs",
    "completed": false,
    "priority": "high",
    "dueDate": "2026-12-10T00:00:00.000Z"
  }
}
```

## Project structure
```text
backend/
  config/db.js
  controllers/taskController.js
  middleware/errorHandler.js
  models/Task.js
  routes/taskRoutes.js
  services/taskService.js
  server.js
frontend/
  src/App.jsx
  src/api.js
  src/main.jsx
  src/styles.css
```

## Postman testing
Use `http://localhost:5000/api/tasks`.
- GET: retrieve tasks
- POST: create task (Body → raw → JSON)
- PUT: update task by MongoDB `_id`
- PATCH: `/:id/toggle`
- DELETE: `/:id`

## Deployment
- Backend: deploy the `backend` folder to Render. Set `MONGODB_URI`, `CLIENT_URL` (your deployed frontend URL), and `NODE_ENV=production`. Build command: `npm install`; start command: `npm start`.
- Frontend: deploy the `frontend` folder to Netlify. Set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`. Build command: `npm run build`; publish directory: `dist`.
- Add the Netlify domain to backend `CLIENT_URL`. If you need multiple origins, update the CORS allowlist in `server.js`.
- Never push `.env` files or credentials to GitHub.

## Challenges and solutions
1. MongoDB connection failures: check the URI, database user credentials, IP allowlist, and network access.
2. CORS errors: configure the backend origin allowlist to include the frontend URL.
3. Invalid IDs: validate MongoDB ObjectIds and return a clear 400 response.
4. Missing fields: validate request bodies and return 400 errors before saving.
5. Frontend/backend URL mismatch: configure `VITE_API_URL` in the frontend environment.
=======
# task-8-todo-list-mongodb
>>>>>>> 8bef002b8c3338f10008279556ce67b0f6cbbfad

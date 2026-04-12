# SmartFlow v2

SmartFlow v2 is a full-stack productivity dashboard that helps users plan work, manage tasks, track progress, and generate AI-assisted schedules.

It includes:

- Secure authentication and user profiles
- Task management with priorities, categories, deadlines, and subtasks
- AI planning that generates daily or weekly schedules from pending tasks
- Analytics views for completion trends, category breakdowns, and productivity insights
- Calendar and history pages for planning and review

## Tech Stack

### Frontend

- React 18
- React Router
- Axios
- Framer Motion
- Recharts
- date-fns

### Backend

- Node.js
- Express
- MongoDB + Mongoose
- JWT authentication
- Helmet, CORS, Morgan, express-rate-limit

## Project Structure

```text
smartflow-v2/
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    server.js
    package.json
  frontend/
    public/
    src/
      components/
      context/
      pages/
      styles/
      utils/
    package.json
```

## Main App Modules

### Authentication

- Register and login
- JWT-based protected routes
- Profile and password update endpoints

### Tasks

- Create, update, delete, and filter tasks
- Track status: Todo, In Progress, Completed
- Manage subtasks and due dates

### AI Planner

- Generates structured plans from active tasks
- Supports daily and weekly planning modes
- Uses Hugging Face inference when key is provided, with a local fallback strategy

### Analytics

- Overview metrics (total, completed, pending, overdue)
- Trends and productivity history
- Category and priority distribution
- Calendar-based activity insights

## Getting Started

## 1. Clone repository

```bash
git clone <your-repo-url>
cd smartflow-v2
```

## 2. Install dependencies

Install backend packages:

```bash
cd backend
npm install
```

Install frontend packages:

```bash
cd ../frontend
npm install
```

## 3. Configure environment variables

Create a `.env` file in `backend/`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
HUGGINGFACE_API_KEY=your_huggingface_api_key_optional
```

Optional frontend variable in `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Notes:

- Do not commit real secrets to GitHub.
- Keep `.env` files private.

## 4. Run the app locally

Start backend:

```bash
cd backend
npm run dev
```

Start frontend in a new terminal:

```bash
cd frontend
npm start
```

App URLs:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`

## API Route Groups

- `/api/auth` for auth and profile operations
- `/api/tasks` for task CRUD and status actions
- `/api/ai` for AI plan generation and plan history
- `/api/analytics` for reporting and insights

## Production Notes

- Set strong values for `JWT_SECRET` and database credentials.
- Restrict backend CORS to trusted frontend domains.
- Configure environment-specific API URLs.
- Use process managers and proper logging for uptime and monitoring.

## License

Add your preferred license (MIT, Apache-2.0, etc.) before publishing publicly.

# Gym GYNI — AI Food Scanner (MERN)

Monorepo for an AI-powered food scanner app aimed at gym beginners. This foundation includes user authentication, health profile onboarding, and a minimalist dashboard with a placeholder for the future scanner.

## Project structure

```
Gym GYNI/
├── backend/          # Express + TypeScript + MongoDB
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── utils/
└── frontend/         # React + Vite + Tailwind CSS
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── pages/
        └── types/
```

## Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** running locally (or a MongoDB Atlas connection string)

## 1. Install dependencies

Open two terminals, or run from the project root:

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

## 2. Configure environment variables

### Backend

```bash
cd backend
copy .env.example .env
```

Edit `backend/.env`:

| Variable        | Description                          |
|-----------------|--------------------------------------|
| `PORT`          | API port (default `5000`)            |
| `MONGODB_URI`   | Use `memory` for dev without MongoDB install; or a real MongoDB URI |
| `JWT_SECRET`    | Secret for signing tokens (change it) |
| `JWT_EXPIRES_IN`| Token lifetime (e.g. `7d`)           |
| `CLIENT_URL`    | Frontend URL for CORS (`http://localhost:5173`) |

### Frontend

```bash
cd frontend
copy .env.example .env
```

`frontend/.env` should contain:

```
VITE_API_URL=http://localhost:5000
```

The Vite dev server also proxies `/api` to the backend when `VITE_API_URL` is empty during local dev.

## 3. Database (pick one)

**Easiest for local dev** — in `backend/.env` use:

```
MONGODB_URI=memory
```

No MongoDB install needed. User data resets when you stop the API.

**Production / persistent data** — install MongoDB locally, use Atlas, and set:

```
MONGODB_URI=mongodb://127.0.0.1:27017/gym-gyni
```

## 4. Run the servers

**Terminal 1 — API:**

```bash
cd backend
npm run dev
```

API: `http://localhost:5000`  
Health check: `GET http://localhost:5000/api/health`

**Terminal 2 — Web app:**

```bash
cd frontend
npm run dev
```

App: `http://localhost:5173`

## API endpoints

| Method | Route                 | Auth | Description              |
|--------|-----------------------|------|--------------------------|
| POST   | `/api/auth/signup`    | No   | Register + health profile |
| POST   | `/api/auth/login`     | No   | Login, returns JWT        |
| GET    | `/api/user/profile`   | Yes  | Get current user profile  |
| PUT    | `/api/user/profile`   | Yes  | Update name / health data |
| POST   | `/api/scan/food`      | Yes  | Analyze food photo (base64 image in JSON body) |

Protected routes require header: `Authorization: Bearer <token>`

### AI food scanner

On the dashboard, use **Open camera** or **Upload photo**, then **Analyze food**.

- **Demo mode** (default): personalized estimates from your fitness goal and health profile.
- **Real AI vision**: add `OPENAI_API_KEY` to `backend/.env` (uses GPT-4o-mini vision).

## Production build

```bash
cd backend
npm run build
npm start
```

```bash
cd frontend
npm run build
npm run preview
```

## Tech stack

- **Backend:** Node.js, Express, TypeScript, Mongoose, bcrypt, JWT
- **Frontend:** React 18, React Router, Tailwind CSS, Vite, Context API

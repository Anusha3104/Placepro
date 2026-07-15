# PlacePro — Placement Simulator & Readiness Analyzer

A full-stack MERN application that simulates real campus placement processes and calculates readiness scores for top IT companies.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |
| HTTP | Axios |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |

---

## Project Structure

```
placement-simulator/
├── backend/
│   ├── config/         # DB connection
│   ├── controllers/    # Business logic
│   ├── middleware/     # Auth & error middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routes
│   ├── utils/          # JWT helper + seeder
│   └── server.js
└── frontend/
    └── src/
        ├── components/ # Reusable UI components
        ├── context/    # Auth context
        ├── layouts/    # Main layout with sidebar
        ├── pages/      # All page components
        ├── routes/     # Protected route guards
        └── services/   # Axios API layer
```

---

## Prerequisites

- Node.js >= 18
- MongoDB (local or Atlas)
- npm >= 9

---

## Quick Start

### 1. Clone and install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure backend environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/placement_simulator
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d
NODE_ENV=development
```

### 3. Seed the database

```bash
cd backend
npm run seed
```

This creates:
- **7 companies** (TCS, Infosys, Accenture, Cognizant, Capgemini, Deloitte, EXL)
- **60+ questions** across aptitude, technical, and core CS
- **Admin account**: `admin@placement.com` / `admin123`
- **Student account**: `student@placement.com` / `student123`

### 4. Start the servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev     # uses nodemon for hot reload
# or: npm start

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## Features

### Student Features

| Feature | Description |
|---|---|
| **Aptitude Test** | 20 MCQs • Quant, Logical, Verbal • 30 min timer + auto-submit |
| **Technical Round** | 20 MCQs • Arrays, Trees, Graphs, DP etc. • 40 min timer |
| **Core CS Subjects** | 20 MCQs • DBMS, OS, Networks, OOPs, SQL • 30 min |
| **Placement Simulator** | Full 4-round simulation: Aptitude → Technical → Core → HR |
| **HR Round** | Open-ended text answers saved to MongoDB |
| **Company Readiness** | Weighted score for 7 top IT companies |
| **Weakness Detector** | Automatically identifies weak topics from test history |
| **Personalized Roadmap** | Week-by-week study plan based on weaknesses |
| **Analytics Dashboard** | Score trends, radar chart, topic breakdown |
| **Profile Management** | Edit details, set target companies |

### Admin Features

- Add / Edit / Delete questions
- Add companies with custom readiness weights
- View all registered students
- View platform-wide analytics

---

## Company Readiness Weights

| Company | Aptitude | Coding | Core CS |
|---|---|---|---|
| TCS | 45% | 25% | 30% |
| Infosys | 40% | 30% | 30% |
| Accenture | 35% | 35% | 30% |
| Cognizant | 40% | 30% | 30% |
| Capgemini | 35% | 30% | 35% |
| Deloitte | 25% | 35% | 40% |
| EXL | 30% | 35% | 35% |

**Readiness Formula:**
```
readinessScore = (aptitudeScore × aptitudeWeight)
               + (codingScore × codingWeight)
               + (coreScore × coreWeight)
```

---

## REST API Reference

### Auth
```
POST  /api/auth/register     Register new student
POST  /api/auth/login        Login and get JWT
GET   /api/auth/me           Get current user
```

### Questions
```
GET   /api/questions/test/:type    Get random test questions (type: aptitude|technical|core)
GET   /api/questions               Get all questions (admin)
POST  /api/questions               Add question (admin)
PUT   /api/questions/:id           Update question (admin)
DELETE /api/questions/:id          Delete question (admin)
```

### Results
```
POST  /api/results           Submit test answers & get scored result
GET   /api/results           Get user's test history
GET   /api/results/roadmap   Get personalized study roadmap
```

### Dashboard
```
GET   /api/dashboard         Full dashboard data (stats, trends, readiness)
```

### Companies
```
GET   /api/companies              List all companies
POST  /api/companies/readiness    Calculate readiness for given scores
POST  /api/companies              Add company (admin)
```

### Simulator
```
GET   /api/simulator/start    Get all 4-round questions for a company
POST  /api/simulator/submit   Submit full simulation result
```

### Admin
```
GET    /api/admin/users        All students
DELETE /api/admin/users/:id    Delete student
GET    /api/admin/analytics    Platform analytics
```

---

## Default Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@placement.com | admin123 |
| Student | student@placement.com | student123 |

---

## Environment Variables

```env
# backend/.env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/placement_simulator
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=30d
NODE_ENV=development
```

```env
# frontend/.env
VITE_API_URL=http://localhost:5000/api
```

---

## Building for Production

```bash
# Build frontend
cd frontend
npm run build
# Output in frontend/dist/

# Backend production start
cd backend
NODE_ENV=production npm start
```

For deployment, serve the `frontend/dist` folder via Nginx or a CDN, and deploy the backend to Railway, Render, or any Node.js host.

---

## Troubleshooting

**"No questions available"** — Run `npm run seed` in the backend directory.

**MongoDB connection error** — Ensure MongoDB is running locally (`mongod`) or update `MONGODB_URI` to your Atlas connection string.

**CORS errors** — Ensure `VITE_API_URL` in frontend `.env` matches your backend URL exactly.

**JWT errors** — Clear `localStorage` in the browser and log in again.

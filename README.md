# 🎬 MovieMate

![MERN Stack](https://img.shields.io/badge/Stack-MERN-blue)
![React](https://img.shields.io/badge/Frontend-React%20%7C%20Vite-61DAFB)
![JWT](https://img.shields.io/badge/Auth-JWT%20%7C%20Google_OAuth-green)
![Socket.IO](https://img.shields.io/badge/RealTime-Socket.IO-black)
![AI](https://img.shields.io/badge/AI-Semantic_Search%20%7C%20FastAPI-purple)
![Deploy](https://img.shields.io/badge/Deploy-Render%20%7C%20Vercel-orange)

**MovieMate** is a full-stack movie and TV discovery platform that combines TMDB data, semantic search, personalized recommendations, real-time social features, and a clean, responsive viewing experience.

It helps users discover titles, save favorites, maintain a watchlist, leave ratings and notes, join watch parties, compare analytics, and find personalized recommendations based on their activity.

---

## 🎯 The Engineering Challenge

> *How do you turn a large third-party movie catalog into a fast, personalized, real-time discovery experience—not just another browse-and-search CRUD application?*

MovieMate answers this with three connected systems:

1. **The Data Layer:** TMDB responses are proxied through the Express backend, cached with Redis when available, and converted into a single product experience.
2. **The Intelligence Layer:** Natural-language queries are ranked with dense concept embeddings, cosine similarity, genre context, and a FastAPI recommender service.
3. **The Real-Time Layer:** Socket.IO powers watch-party rooms, live presence, notifications, comments, and synchronized discovery activity.

---

## 🌐 Live Demo

| Service | URL |
|---|---|
| **Frontend** | [https://movie-mate-seven-nu.vercel.app](https://movie-mate-seven-nu.vercel.app/) |
| **Backend** | [https://moviemate-l4ts.onrender.com](https://moviemate-l4ts.onrender.com/) |

---

## 🚀 Core Features

### 🔎 Discovery and Search
- Browse trending movies, top-rated titles, popular TV shows, and upcoming releases.
- Search the TMDB catalog by title or keyword.
- Use natural-language AI search for concepts such emotional mood, genre, theme, or story style.
- Open detailed movie and series pages with posters, ratings, trailers, and streaming availability.

### 🧠 AI and Personalization
- Semantic movie search using dense embeddings and cosine similarity.
- Taste profiles built from favorites, watch history, watchlists, notes, and reviews.
- Hybrid recommendations that combine content signals, genre affinity, recent activity, and collaborative signals.
- Taste-shift detection highlights rising and fading genre preferences.

### 📚 Personal Library
- Save movies and TV shows to a watchlist.
- Mark favorites and maintain recently viewed history.
- Add ratings and personal notes.
- Create and manage custom movie lists.

### 💬 Social and Real-Time Features
- Live comments and movie reviews.
- Socket.IO notifications for library and review activity.
- Watch-party rooms with invite codes and live participant state.
- Real-time synchronized chat and playback events.

### 📊 Analytics and Administration
- User analytics for ratings, favorites, activity, and library trends.
- Backend monitoring for response time, traffic, cache status, and error metrics.
- Prometheus-compatible metrics output.
- Role-protected admin dashboards and moderation tools.

### 🔐 Authentication and Security
- Email/password authentication with bcrypt password hashing.
- JWT access and refresh token support.
- Google OAuth 2.0 login.
- Role-based admin authorization.
- Configurable rate limiting with Redis and in-memory fallback.

### 🎨 Frontend and UI/UX
- Refined dark slate and soft teal visual system.
- Responsive desktop, tablet, and mobile layouts.
- Compact navbar with a More menu for secondary and account features.
- Keyboard focus states, labeled controls, and reduced-motion support.
- Carousel, modal, notification, loading, and empty states.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, CSS Modules, Chart.js, React Hot Toast |
| **Backend** | Node.js, Express 5, Socket.IO |
| **Databases** | MongoDB + Mongoose, PostgreSQL + Prisma |
| **Caching** | Redis with in-memory fallback |
| **AI Service** | Python, FastAPI, Scikit-learn, NumPy, FAISS |
| **Authentication** | JWT, bcrypt, Google OAuth 2.0 |
| **Media Data** | TMDB API |
| **Media Storage** | Cloudinary |
| **Observability** | Custom metrics, request timing, Prometheus endpoint |
| **Deployment** | Render, Vercel |

---

## 🧩 Architecture

```text
MovieMate/
├── frontend/               # React 19 SPA
│   ├── src/
│   │   ├── api/            # REST and TMDB API clients
│   │   ├── components/     # Navbar, cards, modals, dashboards
│   │   ├── hooks/          # Library, analytics, comments, notifications
│   │   ├── pages/          # Discovery and account pages
│   │   └── styles/         # Global visual system
│   └── vite.config.js
│
├── backend/                # Express API
│   ├── controllers/        # Request and business logic
│   ├── middleware/         # Auth, logging, monitoring, rate limits
│   ├── models/             # Mongoose models
│   ├── routes/             # REST route modules
│   ├── services/           # TMDB, Redis, vectors, intelligence
│   ├── socket/             # Watch-party Socket.IO handlers
│   ├── prisma/             # PostgreSQL schema
│   └── server.js
│
└── ml-service/             # Python AI service
    ├── app/
    │   ├── main.py         # FastAPI endpoints
    │   ├── embeddings.py   # Vector indexing
    │   └── recommender.py  # Taste profiles and recommendations
    └── tests/
```

---

## 📡 API Overview

| Area | Base Path | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Login, registration, refresh, Google OAuth |
| Library | `/api/library` | Favorites, watchlist, and viewing history |
| Notes | `/api/notes` | Personal ratings and notes |
| Lists | `/api/lists` | Custom movie lists |
| TMDB Proxy | `/api/tmdb` | Movies, TV, search, videos, providers |
| Intelligence | `/api/intelligence` | Semantic search and recommendations |
| Comments | `/api/comments` | Real-time comments |
| Reviews | `/api/reviews` | Ratings and reviews |
| Watch Parties | `/api/watch-party` | Room metadata and statistics |
| Monitoring | `/api/monitoring` | Health, metrics, Prometheus, cache controls |
| Admin | `/api/admin` | Protected administrative operations |

---

## 🧪 Testing

The repository includes Jest and Node test suites for authentication, API behavior, notes, reports, movie intelligence, and watch parties.

```bash
# Backend tests
cd backend
npm test
npm run test:unit

# Frontend production build
cd ../frontend
npm run build
npm run lint

# ML service tests
cd ../ml-service
pytest
```

---

## ⚙️ Local Setup

### Prerequisites

- Node.js 18+
- npm
- MongoDB
- PostgreSQL
- Redis, optional
- Python 3.10+
- TMDB API token

### 1. Clone the repository

```bash
git clone https://github.com/ankitparida-dev/MovieMate.git
cd MovieMate
```

### 2. Configure the frontend

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_TMDB_TOKEN=your_tmdb_bearer_token
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

### 3. Configure the backend

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=mongodb://localhost:27017/moviemate
DATABASE_URL=postgresql://user:password@localhost:5432/moviemate

JWT_SECRET=replace_with_a_long_random_secret
JWT_REFRESH_SECRET=replace_with_another_long_random_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret

TMDB_API_TOKEN=your_tmdb_bearer_token
ML_SERVICE_URL=http://localhost:8000

REDIS_URL=
ALLOWED_ORIGINS=http://localhost:5173
```

Optional integrations include Cloudinary, Brevo or Mailgun, Redis configuration, and pgvector synchronization.

### 4. Start the services

Terminal 1 - Backend:

```bash
cd backend
npm install
npx prisma generate
npm run dev
```

Terminal 2 - Frontend:

```bash
cd frontend
npm install
npm run dev
```

Terminal 3 - Optional ML service:

```bash
cd ml-service
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open `http://localhost:5173`.

---

## 🚀 Deployment

| Service | Platform |
|---|---|
| **Frontend** | Vercel |
| **Backend** | Render |
| **MongoDB** | MongoDB Atlas or another managed MongoDB provider |
| **PostgreSQL** | Managed PostgreSQL with Prisma |
| **Redis** | Optional managed Redis |
| **ML Service** | Render, Railway, or another FastAPI-compatible host |

Set all corresponding environment variables in each hosting provider. Keep API tokens and OAuth secrets server-side or in protected environment variables.

---

## 📈 Observability

- `GET /api/ping` - lightweight availability check
- `GET /api/monitoring/health` - database, Redis, and ML service health
- `GET /api/monitoring/metrics` - dashboard metrics payload
- `GET /api/monitoring/prometheus` - Prometheus text metrics
- `POST /api/monitoring/cache/flush` - admin-only TMDB cache flush

---

## 📄 License

This project is intended for educational and portfolio use. Movie and TV metadata is provided through TMDB and remains subject to TMDB terms of use.

---

## 🙏 Acknowledgments

- [TMDB](https://www.themoviedb.org/) - Movie and TV data
- [Socket.IO](https://socket.io/) - Real-time communication
- [FastAPI](https://fastapi.tiangolo.com/) - Intelligence service
- [Chart.js](https://www.chartjs.org/) - Analytics visualizations
- [Cloudinary](https://cloudinary.com/) - Media storage
- [Google OAuth](https://developers.google.com/identity/protocols/oauth2) - Social authentication

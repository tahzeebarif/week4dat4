# ⚡ ScorePulse — Live Sports Score App

A real-time sports score tracker built with **Next.js**, **RTK Query**, **Socket.IO**, and **Tailwind CSS**.

![ScorePulse](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![RTK Query](https://img.shields.io/badge/RTK_Query-2.1-purple?style=flat-square&logo=redux)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7-010101?style=flat-square&logo=socket.io)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.3-38bdf8?style=flat-square&logo=tailwindcss)

---

## 🏟️ Features

| Feature | Technology |
|---|---|
| Fetch match data, teams, standings | **RTK Query** (REST API) |
| Real-time score updates every 4s | **Socket.IO** |
| Live event notifications (toasts) | **Socket.IO + Redux** |
| Live ticker bar | **Socket.IO events** |
| Match detail with event timeline | **RTK Query + Socket.IO room** |
| Filter by sport / match status | **RTK Query** with dynamic params |
| Standings table | **RTK Query** |
| Fully responsive dark UI | **Tailwind CSS** |

---

## 📁 Project Structure

```
ScorePulse/
├── backend/
│   ├── server.js          # Express + Socket.IO server
│   └── package.json
│
└── frontend/
    ├── pages/
    │   ├── _app.js        # Redux Provider
    │   └── index.js       # Main page
    ├── components/
    │   ├── Navbar.js          # Header + sport tabs + live ticker
    │   ├── MatchCard.js       # Individual match card with live score
    │   ├── MatchDetail.js     # Match detail modal with event timeline
    │   ├── Notifications.js   # Toast notifications for goals/wickets
    │   ├── StandingsTable.js  # League standings via RTK Query
    │   └── LiveEventsFeed.js  # Real-time events sidebar
    ├── store/
    │   ├── store.js           # Redux store config
    │   ├── sportsApi.js       # RTK Query API endpoints
    │   └── liveScoreSlice.js  # Socket.IO state slice
    ├── hooks/
    │   └── useSocket.js       # Socket.IO custom hook
    └── styles/
        └── globals.css        # Global Tailwind + custom styles
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

---

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/scorepulse.git
cd scorepulse
```

---

### 2. Setup Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on **http://localhost:4000**

#### Available API Endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/matches` | All matches (filter: `?sport=football&status=LIVE`) |
| GET | `/api/matches/:id` | Single match details |
| GET | `/api/teams` | All teams (filter: `?sport=cricket`) |
| GET | `/api/standings` | League standings |

#### Socket.IO Events:

| Event | Direction | Description |
|---|---|---|
| `live_matches` | Server → Client | Full list of live matches |
| `score_update` | Server → Client | Score change for a match |
| `match_update` | Server → Client | Full match update with events |
| `join_match` | Client → Server | Join a specific match room |
| `leave_match` | Client → Server | Leave a specific match room |

---

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:3000**

---

### 4. Environment Variables

Create `.env.local` in the `frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

For production (Vercel), add:
```env
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
NEXT_PUBLIC_SOCKET_URL=https://your-backend.onrender.com
```

---

## 🌐 Deployment

### Backend → Render.com

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
5. Copy the deployed URL

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect GitHub repo
3. Set **Root directory**: `frontend`
4. Add Environment Variables:
   - `NEXT_PUBLIC_API_URL` = your Render backend URL
   - `NEXT_PUBLIC_SOCKET_URL` = your Render backend URL
5. Deploy!

---

## 🧠 How RTK Query Is Used

```js
// store/sportsApi.js
export const sportsApi = createApi({
  reducerPath: "sportsApi",
  baseQuery: fetchBaseQuery({ baseUrl: `${API_URL}/api` }),
  endpoints: (builder) => ({
    getMatches: builder.query({
      query: ({ sport, status }) => `/matches?sport=${sport}&status=${status}`,
      pollingInterval: 30000, // fallback polling
    }),
    getMatch: builder.query({ query: (id) => `/matches/${id}` }),
    getTeams: builder.query({ query: ({ sport }) => `/teams?sport=${sport}` }),
    getStandings: builder.query({ query: () => `/standings` }),
  }),
});
```

- ✅ Auto-caches responses
- ✅ Handles loading/error states
- ✅ Refetches with filters (sport, status)
- ✅ Polling as fallback every 30s

---

## 🔌 How Socket.IO Is Used

```js
// hooks/useSocket.js
socket.on("live_matches", (matches) => dispatch(setLiveMatches(matches)));
socket.on("score_update", (data) => dispatch(updateScore(data)));
socket.on("match_update", (match) => dispatch(setMatchUpdate(match)));

// Join a specific match room for detailed updates
socket.emit("join_match", matchId);
```

- ✅ Live score updates every ~4 seconds
- ✅ Toast notifications for goals/wickets
- ✅ Live event ticker in navbar
- ✅ Match-specific rooms for detail view

---

## 📸 Screenshots

> Run the app to see it live!

- 🟢 **Green dot** = Socket.IO connected
- 🔴 **LIVE badge** = Live matches with pulsing indicator  
- ⚽ **Score pop animation** = When score changes in real-time
- 🔔 **Toast notifications** = Goals, Wickets, 3-Pointers

---

## 👨‍💻 Author

Built as part of the RTK Query + Socket.IO assignment.

- RTK Query handles all REST API calls with caching
- Socket.IO handles all real-time bidirectional updates
- Redux Toolkit bridges both data sources into a unified state

---

## 📄 License

MIT

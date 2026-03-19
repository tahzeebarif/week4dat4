const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// ─── MOCK DATA ───────────────────────────────────────────────────────────────

const teams = {
  // Football
  t1:  { id: "t1",  name: "Real Madrid",     shortName: "RMA", logo: "⚪", sport: "football", country: "Spain" },
  t2:  { id: "t2",  name: "Barcelona",        shortName: "BAR", logo: "🔵", sport: "football", country: "Spain" },
  t3:  { id: "t3",  name: "Manchester City",  shortName: "MCI", logo: "🩵", sport: "football", country: "England" },
  t4:  { id: "t4",  name: "Arsenal",          shortName: "ARS", logo: "🔴", sport: "football", country: "England" },
  t5:  { id: "t5",  name: "PSG",              shortName: "PSG", logo: "🟣", sport: "football", country: "France" },
  t6:  { id: "t6",  name: "Bayern Munich",    shortName: "BAY", logo: "🟥", sport: "football", country: "Germany" },
  // Cricket
  t7:  { id: "t7",  name: "India",            shortName: "IND", logo: "🇮🇳", sport: "cricket", country: "India" },
  t8:  { id: "t8",  name: "Pakistan",         shortName: "PAK", logo: "🇵🇰", sport: "cricket", country: "Pakistan" },
  t9:  { id: "t9",  name: "Australia",        shortName: "AUS", logo: "🇦🇺", sport: "cricket", country: "Australia" },
  t10: { id: "t10", name: "England",          shortName: "ENG", logo: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", sport: "cricket", country: "England" },
};

let matches = [
  {
    id: "m1", sport: "football", homeTeam: "t1", awayTeam: "t2",
    homeScore: 2, awayScore: 1, status: "LIVE", minute: 67,
    venue: "Santiago Bernabéu, Madrid", competition: "La Liga",
    date: new Date().toISOString(),
    events: [
      { id: "e1", type: "GOAL",        emoji: "⚽", label: "GOAL",        team: "home", player: "Vinicius Jr.",  minute: 23, matchId: "m1" },
      { id: "e2", type: "YELLOW_CARD", emoji: "🟨", label: "Yellow Card", team: "away", player: "Pedri",        minute: 35, matchId: "m1" },
      { id: "e3", type: "GOAL",        emoji: "⚽", label: "GOAL",        team: "away", player: "Lewandowski",  minute: 51, matchId: "m1" },
      { id: "e4", type: "GOAL",        emoji: "⚽", label: "GOAL",        team: "home", player: "Bellingham",   minute: 62, matchId: "m1" },
    ],
  },
  {
    id: "m2", sport: "football", homeTeam: "t3", awayTeam: "t4",
    homeScore: 1, awayScore: 1, status: "LIVE", minute: 45,
    venue: "Etihad Stadium, Manchester", competition: "Premier League",
    date: new Date().toISOString(),
    events: [
      { id: "e5", type: "GOAL", emoji: "⚽", label: "GOAL", team: "home", player: "Haaland", minute: 18, matchId: "m2" },
      { id: "e6", type: "GOAL", emoji: "⚽", label: "GOAL", team: "away", player: "Saka",    minute: 41, matchId: "m2" },
    ],
  },
  {
    id: "m3", sport: "cricket", homeTeam: "t7", awayTeam: "t8",
    homeScore: 245, awayScore: 3, awayOvers: "32.4",
    homeWickets: 10, awayWickets: 3, status: "LIVE",
    venue: "Eden Gardens, Kolkata", competition: "ICC Champions Trophy", format: "ODI",
    date: new Date().toISOString(),
    events: [
      { id: "e7", type: "WICKET", emoji: "🎯", label: "Wicket!", team: "away", player: "Babar Azam", minute: 0, matchId: "m3", detail: "LBW b. Bumrah" },
      { id: "e8", type: "SIX",    emoji: "6️⃣", label: "SIX!",    team: "away", player: "Rizwan",    minute: 0, matchId: "m3", detail: "6 off Shami" },
    ],
  },
  {
    id: "m4", sport: "football", homeTeam: "t5", awayTeam: "t6",
    homeScore: 0, awayScore: 0, status: "UPCOMING", minute: 0,
    venue: "Parc des Princes, Paris", competition: "Champions League",
    date: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    events: [],
  },
  {
    id: "m5", sport: "cricket", homeTeam: "t9", awayTeam: "t10",
    homeScore: 312, awayScore: 287, homeWickets: 10, awayWickets: 10,
    status: "FINISHED", venue: "MCG, Melbourne", competition: "Ashes Series", format: "Test",
    date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    result: "Australia won by 25 runs", events: [],
  },
  {
    id: "m6", sport: "football", homeTeam: "t1", awayTeam: "t3",
    homeScore: 1, awayScore: 2, status: "FINISHED",
    venue: "Santiago Bernabéu, Madrid", competition: "Champions League",
    date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    result: "Manchester City won 2-1", events: [],
  },
];

// ─── REST API ENDPOINTS ───────────────────────────────────────────────────────

app.get("/api/matches", (req, res) => {
  const { sport, status } = req.query;
  let filtered = matches;
  if (sport && sport !== "all")   filtered = filtered.filter((m) => m.sport === sport);
  if (status && status !== "all") filtered = filtered.filter((m) => m.status === status);
  const enriched = filtered.map((m) => ({
    ...m,
    homeTeamData: teams[m.homeTeam],
    awayTeamData: teams[m.awayTeam],
  }));
  res.json({ matches: enriched, total: enriched.length });
});

app.get("/api/matches/:id", (req, res) => {
  const match = matches.find((m) => m.id === req.params.id);
  if (!match) return res.status(404).json({ error: "Match not found" });
  res.json({ ...match, homeTeamData: teams[match.homeTeam], awayTeamData: teams[match.awayTeam] });
});

app.get("/api/teams", (req, res) => {
  const { sport } = req.query;
  let result = Object.values(teams);
  if (sport && sport !== "all") result = result.filter((t) => t.sport === sport);
  res.json({ teams: result });
});

app.get("/api/standings", (req, res) => {
  const standings = {
    football: [
      { position: 1, team: teams["t1"], played: 28, won: 22, drawn: 4, lost: 2, gf: 75, ga: 22, points: 70 },
      { position: 2, team: teams["t2"], played: 28, won: 20, drawn: 5, lost: 3, gf: 68, ga: 28, points: 65 },
      { position: 3, team: teams["t3"], played: 28, won: 19, drawn: 6, lost: 3, gf: 72, ga: 30, points: 63 },
      { position: 4, team: teams["t4"], played: 28, won: 18, drawn: 5, lost: 5, gf: 60, ga: 32, points: 59 },
    ],
    cricket: [
      { position: 1, team: teams["t7"], played: 8, won: 7, lost: 1, pts: 14, nrr: "+1.45" },
      { position: 2, team: teams["t9"], played: 8, won: 6, lost: 2, pts: 12, nrr: "+0.92" },
      { position: 3, team: teams["t8"], played: 8, won: 5, lost: 3, pts: 10, nrr: "+0.31" },
      { position: 4, team: teams["t10"],played: 8, won: 4, lost: 4, pts: 8,  nrr: "-0.18" },
    ],
  };
  res.json(standings);
});

// ─── SOCKET.IO ────────────────────────────────────────────────────────────────

io.on("connection", (socket) => {
  console.log(`🟢 Client connected: ${socket.id}`);
  const liveMatches = matches
    .filter((m) => m.status === "LIVE")
    .map((m) => ({ ...m, homeTeamData: teams[m.homeTeam], awayTeamData: teams[m.awayTeam] }));
  socket.emit("live_matches", liveMatches);

  socket.on("join_match", (matchId) => {
    socket.join(`match_${matchId}`);
    const match = matches.find((m) => m.id === matchId);
    if (match)
      socket.emit("match_update", { ...match, homeTeamData: teams[match.homeTeam], awayTeamData: teams[match.awayTeam] });
    console.log(`📌 ${socket.id} joined match ${matchId}`);
  });

  socket.on("leave_match", (matchId) => socket.leave(`match_${matchId}`));
  socket.on("disconnect", () => console.log(`🔴 Client disconnected: ${socket.id}`));
});

// ─── SIMULATE LIVE UPDATES ────────────────────────────────────────────────────

const eventTypes = {
  football: [
    { type: "GOAL",         emoji: "⚽", label: "GOAL" },
    { type: "YELLOW_CARD",  emoji: "🟨", label: "Yellow Card" },
    { type: "RED_CARD",     emoji: "🟥", label: "Red Card" },
    { type: "SUBSTITUTION", emoji: "🔄", label: "Substitution" },
    { type: "CORNER",       emoji: "🚩", label: "Corner" },
  ],
  cricket: [
    { type: "WICKET", emoji: "🎯", label: "Wicket!" },
    { type: "SIX",    emoji: "6️⃣", label: "SIX!" },
    { type: "FOUR",   emoji: "4️⃣", label: "FOUR!" },
    { type: "MAIDEN", emoji: "0️⃣", label: "Maiden Over" },
  ],
};

const footballPlayers = ["Vinicius Jr.", "Bellingham", "Mbappé", "Haaland", "Saka", "Lewandowski", "De Bruyne", "Pedri"];
const cricketPlayers  = ["Virat Kohli", "Rohit Sharma", "Babar Azam", "Rizwan", "Smith", "Warner", "Root", "Stokes"];

function getPlayers(sport) {
  return sport === "football" ? footballPlayers : cricketPlayers;
}

setInterval(() => {
  const liveMatches = matches.filter((m) => m.status === "LIVE");
  if (liveMatches.length === 0) return;

  const match        = liveMatches[Math.floor(Math.random() * liveMatches.length)];
  const sportEvents  = eventTypes[match.sport];
  if (!sportEvents) return;
  const eventTemplate = sportEvents[Math.floor(Math.random() * sportEvents.length)];
  const isHome        = Math.random() > 0.5;
  const player        = getPlayers(match.sport)[Math.floor(Math.random() * getPlayers(match.sport).length)];

  const newEvent = {
    id: `e${Date.now()}`,
    type:      eventTemplate.type,
    emoji:     eventTemplate.emoji,
    label:     eventTemplate.label,
    team:      isHome ? "home" : "away",
    player,
    minute:    match.sport === "football" ? match.minute : undefined,
    matchId:   match.id,
    timestamp: new Date().toISOString(),
  };

  // Update scores
  if (match.sport === "football" && eventTemplate.type === "GOAL") {
    if (isHome) match.homeScore += 1; else match.awayScore += 1;
  }
  if (match.sport === "cricket" && eventTemplate.type === "WICKET") {
    if (isHome) match.homeWickets = (match.homeWickets || 0) + 1;
    else        match.awayWickets = (match.awayWickets || 0) + 1;
  }
  if (match.sport === "football")
    match.minute = Math.min((match.minute || 0) + Math.floor(Math.random() * 3 + 1), 90);

  match.events.push(newEvent);

  const updatedMatch = { ...match, homeTeamData: teams[match.homeTeam], awayTeamData: teams[match.awayTeam] };

  io.to(`match_${match.id}`).emit("match_update", updatedMatch);
  io.emit("score_update", { matchId: match.id, homeScore: match.homeScore, awayScore: match.awayScore, event: newEvent });

  const allLive = matches
    .filter((m) => m.status === "LIVE")
    .map((m) => ({ ...m, homeTeamData: teams[m.homeTeam], awayTeamData: teams[m.awayTeam] }));
  io.emit("live_matches", allLive);

  console.log(`📡 [${match.sport.toUpperCase()}] ${newEvent.label} — ${player} (Match ${match.id})`);
}, 4000);

// ─── START ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

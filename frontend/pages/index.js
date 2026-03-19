import { useState } from "react";
import Head from "next/head";
import { useGetMatchesQuery } from "../store/sportsApi";
import { useSocket } from "../hooks/useSocket";
import Navbar from "../components/Navbar";
import MatchCard from "../components/MatchCard";
import MatchDetail from "../components/MatchDetail";
import Notifications from "../components/Notifications";
import StandingsTable from "../components/StandingsTable";
import LiveEventsFeed from "../components/LiveEventsFeed";

export default function Home() {
  const [activeSport, setActiveSport]   = useState("all");
  const [activeStatus, setActiveStatus] = useState("all");
  const [selectedId,   setSelectedId]   = useState(null);

  // ── RTK Query ────────────────────────────────────────────────────────────────
  const { data, isLoading, isError, isFetching } = useGetMatchesQuery(
    { sport: activeSport, status: activeStatus },
    { pollingInterval: 30000 }
  );

  // ── Socket.IO ────────────────────────────────────────────────────────────────
  useSocket();

  const matches   = data?.matches || [];
  const liveCount = matches.filter(m => m.status === "LIVE").length;

  const statusFilters = [
    { id:"all",      label:"All" },
    { id:"LIVE",     label:`Live (${liveCount})` },
    { id:"UPCOMING", label:"Upcoming" },
    { id:"FINISHED", label:"Finished" },
  ];

  return (
    <>
      <Head>
        <title>ScorePulse — Live Sports Scores</title>
        <meta name="description" content="Real-time sports scores powered by RTK Query + Socket.IO" />
        <meta name="viewport"    content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚡</text></svg>" />
      </Head>

      <div className="gradient-mesh" style={{ minHeight:"100vh" }}>
        <Navbar activeSport={activeSport} onSportChange={setActiveSport} />
        <Notifications />

        <main style={{ maxWidth:1280, margin:"0 auto", padding:"24px 16px" }}>

          {/* Page heading */}
          <div style={{ marginBottom:24 }}>
            <h1 style={{ fontFamily:"'Bebas Neue',cursive", fontSize:"clamp(2.2rem,5vw,3.2rem)",
              letterSpacing:"0.06em", color:"#f0f0f0", margin:0, lineHeight:1 }}>
              <span style={{ color:"var(--neon-green)" }}>Score</span>Pulse
            </h1>
            <p style={{ color:"#555", fontSize:"0.72rem", fontFamily:"'JetBrains Mono',monospace", marginTop:4 }}>
              Real-time scores · RTK Query + Socket.IO
              {isFetching && <span style={{ color:"var(--neon-blue)", marginLeft:8 }}>· Syncing…</span>}
            </p>
          </div>

          {/* Two-column layout */}
          <div style={{ display:"flex", gap:20, alignItems:"flex-start", flexWrap:"wrap" }}>

            {/* ── Left: Match grid ───────────────────────────────────── */}
            <div style={{ flex:"1 1 0", minWidth:280 }}>

              {/* Status filter pills */}
              <div style={{ display:"flex", gap:8, marginBottom:18, overflowX:"auto", paddingBottom:4, scrollbarWidth:"none" }}>
                {statusFilters.map(f => (
                  <button key={f.id} onClick={() => setActiveStatus(f.id)}
                    style={{ flexShrink:0, padding:"6px 16px", borderRadius:20,
                      fontSize:"0.78rem", fontWeight:600, cursor:"pointer", transition:"all .2s",
                      border: activeStatus === f.id
                        ? (f.id==="LIVE" ? "1px solid rgba(255,45,85,0.5)"  : "1px solid rgba(0,255,135,0.4)")
                        : "1px solid rgba(255,255,255,0.1)",
                      background: activeStatus === f.id
                        ? (f.id==="LIVE" ? "rgba(255,45,85,0.14)"           : "rgba(0,255,135,0.12)")
                        : "transparent",
                      color: activeStatus === f.id
                        ? (f.id==="LIVE" ? "var(--neon-red)"                : "var(--neon-green)")
                        : "#666",
                    }}>
                    {f.id==="LIVE" && activeStatus==="LIVE" && (
                      <span style={{ display:"inline-block", width:5, height:5, borderRadius:"50%",
                        background:"var(--neon-red)", marginRight:5, verticalAlign:"middle",
                        animation:"live-pulse 1s infinite" }}></span>
                    )}
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Loading skeletons */}
              {isLoading && (
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:14 }}>
                  {[...Array(4)].map((_,i) => (
                    <div key={i} style={{ height:180, borderRadius:14, background:"rgba(4,20,4,0.65)",
                      border:"1px solid rgba(255,255,255,0.06)", animation:"live-pulse 1.2s ease-in-out infinite" }}></div>
                  ))}
                </div>
              )}

              {/* Error */}
              {isError && (
                <div style={{ textAlign:"center", padding:"60px 20px" }}>
                  <div style={{ fontSize:"2.5rem", marginBottom:12 }}>🔌</div>
                  <div style={{ fontWeight:700, color:"#888", marginBottom:6 }}>Cannot connect to server</div>
                  <div style={{ fontSize:"0.75rem", color:"#555", fontFamily:"'JetBrains Mono',monospace" }}>
                    Make sure backend is running on port 4000
                  </div>
                </div>
              )}

              {/* Match grid */}
              {!isLoading && !isError && (
                <>
                  {matches.length === 0 ? (
                    <div style={{ textAlign:"center", padding:"60px 20px" }}>
                      <div style={{ fontSize:"2.5rem", marginBottom:10 }}>🏟️</div>
                      <div style={{ color:"#888", fontWeight:600 }}>No matches found</div>
                      <div style={{ fontSize:"0.75rem", color:"#555", marginTop:4 }}>Try a different filter</div>
                    </div>
                  ) : (
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:14 }}>
                      {matches.map(m => (
                        <MatchCard key={m.id} match={m} onClick={m => setSelectedId(m.id)} />
                      ))}
                    </div>
                  )}
                  <p style={{ textAlign:"center", fontSize:"0.65rem", color:"#333",
                    fontFamily:"'JetBrains Mono',monospace", marginTop:16 }}>
                    {matches.length} match{matches.length!==1?"es":""} · via RTK Query
                  </p>
                </>
              )}
            </div>

            {/* ── Right: Sidebar ─────────────────────────────────────── */}
            <div style={{ width:280, flexShrink:0, display:"flex", flexDirection:"column", gap:14 }}>
              <LiveEventsFeed />
              <StandingsTable />
            </div>

          </div>
        </main>
      </div>

      {/* Match detail modal */}
      {selectedId && <MatchDetail matchId={selectedId} onClose={() => setSelectedId(null)} />}
    </>
  );
}

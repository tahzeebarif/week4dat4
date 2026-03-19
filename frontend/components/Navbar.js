import { useSelector } from "react-redux";
import { selectIsConnected, selectLatestEvents } from "../store/liveScoreSlice";
import { useEffect, useState } from "react";

export default function Navbar({ activeSport, onSportChange }) {
  const isConnected = useSelector(selectIsConnected);
  const latestEvents = useSelector(selectLatestEvents);
  const [tickerItems, setTickerItems] = useState([]);

  useEffect(() => {
    if (latestEvents.length > 0) setTickerItems(latestEvents.slice(0, 10));
  }, [latestEvents]);

  const sports = [
    { id: "all",      label: "All Sports", icon: "🏟️" },
    { id: "football", label: "Football",   icon: "⚽" },
    { id: "cricket",  label: "Cricket",    icon: "🏏" },
  ];

  return (
    <header className="sticky top-0 z-50">
      {/* Brand bar */}
      <div style={{ background:"var(--pitch-900)", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span style={{ fontFamily:"'Bebas Neue',cursive", fontSize:"1.6rem", letterSpacing:"0.12em", color:"var(--neon-green)" }}>
              SCOREPULSE
            </span>
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded"
              style={{ background:"rgba(255,45,85,0.12)", border:"1px solid rgba(255,45,85,0.35)" }}>
              <div className="live-dot" style={{ width:6, height:6 }}></div>
              <span style={{ fontSize:"0.65rem", fontFamily:"'JetBrains Mono',monospace", fontWeight:700, letterSpacing:"0.15em", color:"var(--neon-red)" }}>LIVE</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width:8, height:8, borderRadius:"50%",
              background: isConnected ? "var(--neon-green)" : "#555",
              boxShadow:  isConnected ? "0 0 8px var(--neon-green)" : "none",
              transition:"all .3s" }}></div>
            <span style={{ fontSize:"0.7rem", fontFamily:"'JetBrains Mono',monospace",
              color: isConnected ? "var(--neon-green)" : "#555" }}>
              {isConnected ? "CONNECTED" : "OFFLINE"}
            </span>
          </div>
        </div>
      </div>

      {/* Live ticker */}
      {tickerItems.length > 0 && (
        <div style={{ background:"rgba(0,255,135,0.04)", borderBottom:"1px solid rgba(0,255,135,0.1)", padding:"6px 0", overflow:"hidden" }}>
          <div className="flex items-center gap-3">
            <span style={{ flexShrink:0, background:"var(--neon-green)", color:"var(--pitch-dark)",
              fontSize:"0.65rem", fontWeight:800, padding:"2px 10px", letterSpacing:"0.15em",
              fontFamily:"'JetBrains Mono',monospace", marginLeft:16 }}>
              TICKER
            </span>
            <div className="ticker-wrapper flex-1">
              <div className="ticker-track" style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:"0.72rem", color:"#aaa" }}>
                {[...tickerItems, ...tickerItems].map((ev, i) => (
                  <span key={i} className={`flex items-center gap-2 event-${ev.type}`}>
                    <span>{ev.emoji || "📡"}</span>
                    <span style={{ fontWeight:700 }}>{ev.label || ev.type}</span>
                    <span style={{ color:"#444" }}>—</span>
                    <span>{ev.player}</span>
                    {ev.minute && <span style={{ color:"#444" }}>{ev.minute}&apos;</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sport tabs */}
      <div style={{ background:"rgba(4,20,4,0.92)", backdropFilter:"blur(12px)", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-7xl mx-auto px-4 py-2 flex gap-1 overflow-x-auto" style={{ scrollbarWidth:"none" }}>
          {sports.map(s => (
            <button key={s.id} onClick={() => onSportChange(s.id)}
              style={{
                flexShrink:0, display:"flex", alignItems:"center", gap:6, padding:"6px 14px",
                borderRadius:6, fontSize:"0.82rem", fontWeight:600, border:"none", cursor:"pointer",
                transition:"all .2s",
                background: activeSport === s.id ? "var(--neon-green)" : "transparent",
                color:       activeSport === s.id ? "var(--pitch-dark)" : "#888",
                boxShadow:   activeSport === s.id ? "0 0 16px rgba(0,255,135,0.35)" : "none",
              }}>
              <span>{s.icon}</span><span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

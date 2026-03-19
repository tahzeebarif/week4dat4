import { useSelector } from "react-redux";
import { selectScoreUpdate } from "../store/liveScoreSlice";
import { useEffect, useRef, useState } from "react";

const sportAccent = { football:"var(--neon-green)", cricket:"var(--neon-orange)" };
const sportIcon   = { football:"⚽", cricket:"🏏" };

function AnimatedScore({ value }) {
  const [popping, setPopping] = useState(false);
  const prev = useRef(value);
  useEffect(() => {
    if (value !== prev.current) {
      setPopping(true);
      const t = setTimeout(() => setPopping(false), 700);
      prev.current = value;
      return () => clearTimeout(t);
    }
  }, [value]);
  return (
    <span className={popping ? "score-changed" : ""}
      style={{ fontFamily:"'Bebas Neue',cursive", fontSize:"2.8rem", lineHeight:1, letterSpacing:"0.04em", color:"#f0f0f0" }}>
      {value}
    </span>
  );
}

export default function MatchCard({ match, onClick }) {
  const live = useSelector(selectScoreUpdate(match.id));
  const homeScore = live?.homeScore ?? match.homeScore;
  const awayScore = live?.awayScore ?? match.awayScore;
  const home = match.homeTeamData;
  const away = match.awayTeamData;
  const accent = sportAccent[match.sport] || "var(--neon-green)";

  const timeLabel = () => {
    if (match.status === "LIVE") {
      if (match.sport === "football")   return `${match.minute || 0}'`;
      if (match.sport === "cricket")    return `${match.awayOvers || "0.0"} ov`;
    }
    if (match.status === "UPCOMING") return new Date(match.date).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
    return "FT";
  };

  const lastEvent = match.events?.length > 0 ? match.events[match.events.length - 1] : null;

  return (
    <div className="match-card" onClick={() => onClick(match)}
      style={{ borderRadius:14, border:"1px solid rgba(255,255,255,0.07)",
        background:"rgba(4,20,4,0.65)", backdropFilter:"blur(8px)", overflow:"hidden" }}>

      {/* Top accent line */}
      <div style={{ height:2, background:`linear-gradient(90deg, ${accent}, transparent)` }}></div>

      <div style={{ padding:"14px 16px" }}>
        {/* Header row */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ fontSize:"0.8rem" }}>{sportIcon[match.sport]}</span>
            <span style={{ fontSize:"0.7rem", fontWeight:700, color:"#666",
              fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.1em", textTransform:"uppercase" }}>
              {match.competition}
            </span>
          </div>

          {match.status === "LIVE" ? (
            <div style={{ display:"flex", alignItems:"center", gap:5, padding:"2px 8px", borderRadius:4,
              background:"rgba(255,45,85,0.12)", border:"1px solid rgba(255,45,85,0.35)" }}>
              <div className="live-dot" style={{ width:5, height:5 }}></div>
              <span style={{ fontSize:"0.65rem", fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
                color:"var(--neon-red)", letterSpacing:"0.1em" }}>{timeLabel()}</span>
            </div>
          ) : (
            <span style={{ fontSize:"0.7rem", fontFamily:"'JetBrains Mono',monospace",
              color: match.status === "UPCOMING" ? "var(--neon-blue)" : "#555", fontWeight:600 }}>
              {timeLabel()}
            </span>
          )}
        </div>

        {/* Teams + Score */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8 }}>
          {/* Home */}
          <div style={{ flex:1 }}>
            <div style={{ fontSize:"1.6rem", marginBottom:4 }}>{home?.logo}</div>
            <div style={{ fontWeight:600, color:"rgba(240,240,240,0.9)", fontSize:"0.82rem", lineHeight:1.3 }}>{home?.name}</div>
            <div style={{ fontSize:"0.68rem", color:"#555", marginTop:2 }}>{home?.country}</div>
          </div>

          {/* Score */}
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", minWidth:90 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <AnimatedScore value={homeScore} />
              <span style={{ color:"#333", fontSize:"1.2rem", fontWeight:100 }}>:</span>
              <AnimatedScore value={awayScore} />
            </div>
            {match.sport === "cricket" && match.format && (
              <span style={{ fontSize:"0.65rem", fontFamily:"'JetBrains Mono',monospace",
                color:"#444", background:"rgba(255,255,255,0.05)", padding:"1px 7px", borderRadius:3, marginTop:3 }}>
                {match.format}
              </span>
            )}
            {match.status === "FINISHED" && match.result && (
              <span style={{ fontSize:"0.6rem", color:"var(--neon-green)", marginTop:3, textAlign:"center", maxWidth:100, lineHeight:1.3 }}>
                {match.result}
              </span>
            )}
          </div>

          {/* Away */}
          <div style={{ flex:1, textAlign:"right" }}>
            <div style={{ fontSize:"1.6rem", marginBottom:4 }}>{away?.logo}</div>
            <div style={{ fontWeight:600, color:"rgba(240,240,240,0.9)", fontSize:"0.82rem", lineHeight:1.3 }}>{away?.name}</div>
            <div style={{ fontSize:"0.68rem", color:"#555", marginTop:2 }}>{away?.country}</div>
          </div>
        </div>

        {/* Venue */}
        <div style={{ marginTop:12, paddingTop:10, borderTop:"1px solid rgba(255,255,255,0.04)",
          display:"flex", alignItems:"center", gap:5 }}>
          <span style={{ fontSize:"0.7rem", color:"#444" }}>📍</span>
          <span style={{ fontSize:"0.68rem", color:"#555", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {match.venue}
          </span>
        </div>

        {/* Latest event */}
        {lastEvent && match.status === "LIVE" && (
          <div className={`event-${lastEvent.type}`} style={{ marginTop:6, display:"flex", alignItems:"center", gap:5 }}>
            <span style={{ fontSize:"0.8rem" }}>{lastEvent.emoji || "📡"}</span>
            <span style={{ fontSize:"0.7rem", fontWeight:700 }}>{lastEvent.label || lastEvent.type}</span>
            <span style={{ fontSize:"0.7rem", color:"#444" }}>—</span>
            <span style={{ fontSize:"0.7rem", color:"#888" }}>{lastEvent.player}</span>
          </div>
        )}
      </div>
    </div>
  );
}

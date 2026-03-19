import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useGetMatchQuery } from "../store/sportsApi";
import { selectScoreUpdate, selectIsConnected } from "../store/liveScoreSlice";
import { useSocket } from "../hooks/useSocket";

const eventEmojis = {
  GOAL:"⚽", YELLOW_CARD:"🟨", RED_CARD:"🟥", SUBSTITUTION:"🔄", CORNER:"🚩",
  WICKET:"🎯", SIX:"6️⃣", FOUR:"4️⃣", MAIDEN:"0️⃣",
  
};

export default function MatchDetail({ matchId, onClose }) {
  const { data: match, isLoading, isError } = useGetMatchQuery(matchId);
  const live = useSelector(selectScoreUpdate(matchId));
  const isConnected = useSelector(selectIsConnected);
  const { joinMatch, leaveMatch } = useSocket();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (matchId) { joinMatch(matchId); return () => leaveMatch(matchId); }
  }, [matchId]);

  useEffect(() => {
    if (match?.events) setEvents([...match.events].reverse());
  }, [match?.events]);

  if (isLoading) return (
    <div style={{ position:"fixed", inset:0, zIndex:60, display:"flex", alignItems:"center", justifyContent:"center",
      background:"rgba(2,10,2,0.88)", backdropFilter:"blur(6px)" }}>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:14 }}>
        <div className="spin" style={{ width:36, height:36, border:"2px solid var(--neon-green)",
          borderTopColor:"transparent", borderRadius:"50%" }}></div>
        <span style={{ color:"var(--neon-green)", fontFamily:"'JetBrains Mono',monospace", fontSize:"0.8rem" }}>
          LOADING MATCH...
        </span>
      </div>
    </div>
  );

  if (isError || !match) return null;

  const home = match.homeTeamData;
  const away = match.awayTeamData;
  const homeScore = live?.homeScore ?? match.homeScore;
  const awayScore = live?.awayScore ?? match.awayScore;

  return (
    <div style={{ position:"fixed", inset:0, zIndex:60, display:"flex", alignItems:"flex-end",
      justifyContent:"center", background:"rgba(2,10,2,0.82)", backdropFilter:"blur(6px)", padding:"0" }}
      onClick={e => e.target === e.currentTarget && onClose()}>

      <div className="fade-in-up" style={{ width:"100%", maxWidth:640, maxHeight:"88vh",
        background:"var(--pitch-900)", border:"1px solid rgba(255,255,255,0.1)",
        borderRadius:"16px 16px 0 0", overflow:"hidden", display:"flex", flexDirection:"column" }}>

        {/* Match header */}
        <div style={{ padding:"18px 20px", borderBottom:"1px solid rgba(255,255,255,0.07)",
          background:"rgba(0,255,135,0.03)", position:"relative" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:"0.7rem", fontFamily:"'JetBrains Mono',monospace", fontWeight:700,
                color:"#555", letterSpacing:"0.12em", textTransform:"uppercase" }}>{match.competition}</span>
              {match.status === "LIVE" && (
                <div style={{ display:"flex", alignItems:"center", gap:5, padding:"2px 7px", borderRadius:4,
                  background:"rgba(255,45,85,0.12)", border:"1px solid rgba(255,45,85,0.35)" }}>
                  <div className="live-dot" style={{ width:5, height:5 }}></div>
                  <span style={{ fontSize:"0.62rem", fontWeight:800, fontFamily:"'JetBrains Mono',monospace",
                    color:"var(--neon-red)", letterSpacing:"0.1em" }}>LIVE</span>
                </div>
              )}
            </div>
            <button onClick={onClose}
              style={{ background:"rgba(255,255,255,0.06)", border:"none", color:"#888",
                width:30, height:30, borderRadius:8, fontSize:"1rem", cursor:"pointer",
                display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
          </div>

          {/* Score */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:"2rem", marginBottom:6 }}>{home?.logo}</div>
              <div style={{ fontWeight:700, color:"#f0f0f0", fontSize:"1rem" }}>{home?.name}</div>
              <div style={{ fontSize:"0.7rem", color:"#555" }}>{home?.shortName}</div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"0 12px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                <span style={{ fontFamily:"'Bebas Neue',cursive", fontSize:"3.5rem", color:"#f0f0f0", lineHeight:1 }}>{homeScore}</span>
                <span style={{ color:"#333", fontSize:"1.5rem" }}>—</span>
                <span style={{ fontFamily:"'Bebas Neue',cursive", fontSize:"3.5rem", color:"#f0f0f0", lineHeight:1 }}>{awayScore}</span>
              </div>
              <span style={{ fontSize:"0.68rem", fontFamily:"'JetBrains Mono',monospace", color:"#555", marginTop:4 }}>
                {match.sport === "football"   && `${match.minute || 0}'`}
                {match.sport === "cricket"    && `${match.format} • ${match.awayOvers || "0.0"} ov`}
              </span>
              {match.result && <span style={{ fontSize:"0.68rem", color:"var(--neon-green)", marginTop:4, textAlign:"center" }}>{match.result}</span>}
            </div>
            <div style={{ flex:1, textAlign:"right" }}>
              <div style={{ fontSize:"2rem", marginBottom:6 }}>{away?.logo}</div>
              <div style={{ fontWeight:700, color:"#f0f0f0", fontSize:"1rem" }}>{away?.name}</div>
              <div style={{ fontSize:"0.7rem", color:"#555" }}>{away?.shortName}</div>
            </div>
          </div>
          <div style={{ marginTop:10, fontSize:"0.7rem", color:"#444", textAlign:"center" }}>📍 {match.venue}</div>
        </div>

        {/* Events feed */}
        <div style={{ flex:1, overflowY:"auto", padding:"14px 16px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
            <span style={{ fontSize:"0.72rem", fontWeight:700, color:"#555", letterSpacing:"0.12em", textTransform:"uppercase", fontFamily:"'JetBrains Mono',monospace" }}>
              Match Events
            </span>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background: isConnected ? "var(--neon-green)" : "#555" }}></div>
              <span style={{ fontSize:"0.65rem", color:"#555", fontFamily:"'JetBrains Mono',monospace" }}>
                {isConnected ? "Real-time" : "Offline"}
              </span>
            </div>
          </div>

          {events.length === 0 ? (
            <div style={{ textAlign:"center", padding:"32px 0", color:"#444", fontSize:"0.82rem" }}>No events yet</div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {events.map((ev, i) => (
                <div key={ev.id || i} className={`fade-in-up event-${ev.type}`}
                  style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px",
                    borderRadius:8, border:"1px solid rgba(255,255,255,0.05)",
                    background:"rgba(255,255,255,0.02)", animationDelay:`${i*0.03}s` }}>
                  <span style={{ fontSize:"1.1rem", flexShrink:0 }}>{eventEmojis[ev.type] || "📡"}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ fontSize:"0.68rem", fontWeight:800, fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.08em" }}>
                        {ev.label || ev.type}
                      </span>
                      <span style={{ fontSize:"0.65rem", color:"#555" }}>
                        {ev.team === "home" ? home?.shortName : away?.shortName}
                      </span>
                    </div>
                    <div style={{ fontSize:"0.82rem", color:"#ccc", fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                      {ev.player}
                    </div>
                    {ev.detail && <div style={{ fontSize:"0.68rem", color:"#555" }}>{ev.detail}</div>}
                  </div>
                  <span style={{ fontSize:"0.65rem", color:"#444", fontFamily:"'JetBrains Mono',monospace", flexShrink:0 }}>
                    {ev.minute ? `${ev.minute}'` : ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useSelector } from "react-redux";
import { selectLatestEvents } from "../store/liveScoreSlice";

const typeColor = {
  GOAL:        "var(--neon-green)",
  SIX:         "var(--neon-green)",
  WICKET:      "var(--neon-red)",
  RED_CARD:    "var(--neon-red)",
  YELLOW_CARD: "#ffd60a",
  FOUR:        "var(--neon-lime)",
  CORNER:      "#666",
  SUBSTITUTION:"#666",
  MAIDEN:      "#666",
};

export default function LiveEventsFeed() {
  const events = useSelector(selectLatestEvents);
  return (
    <div style={{ borderRadius:12, border:"1px solid rgba(255,255,255,0.07)", background:"rgba(4,20,4,0.65)", overflow:"hidden" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"10px 14px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <span style={{ fontSize:"0.7rem", fontWeight:700, color:"#555", letterSpacing:"0.12em",
          textTransform:"uppercase", fontFamily:"'JetBrains Mono',monospace" }}>Live Feed</span>
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <div className="live-dot" style={{ width:5, height:5 }}></div>
          <span style={{ fontSize:"0.65rem", color:"#555", fontFamily:"'JetBrains Mono',monospace" }}>
            {events.length} events
          </span>
        </div>
      </div>

      <div style={{ maxHeight:240, overflowY:"auto" }}>
        {events.length === 0 ? (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"28px 0", gap:6 }}>
            <span style={{ fontSize:"1.5rem", opacity:0.25 }}>📡</span>
            <span style={{ fontSize:"0.72rem", color:"#444" }}>Waiting for events…</span>
          </div>
        ) : (
          <div>
            {events.map((ev, i) => (
              <div key={ev.id || i} className="fade-in-up"
                style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 14px",
                  borderBottom:"1px solid rgba(255,255,255,0.03)",
                  background: i === 0 ? "rgba(255,255,255,0.03)" : "transparent" }}>
                <span style={{ fontSize:"0.9rem", flexShrink:0 }}>{ev.emoji || "📡"}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:"0.68rem", fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
                    color: typeColor[ev.type] || "#888", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {ev.label || ev.type}
                  </div>
                  <div style={{ fontSize:"0.72rem", color:"#888", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {ev.player}
                  </div>
                </div>
                <span style={{ fontSize:"0.62rem", color:"#444", fontFamily:"'JetBrains Mono',monospace", flexShrink:0 }}>
                  {ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useDispatch, useSelector } from "react-redux";
import { selectNotifications, dismissNotification } from "../store/liveScoreSlice";
import { useEffect } from "react";

const eventEmoji = {
  GOAL:        "⚽",
  WICKET:      "🎯",
  SIX:         "6️⃣",
  FOUR:        "4️⃣",
  RED_CARD:    "🟥",
  YELLOW_CARD: "🟨",
  SUBSTITUTION:"🔄",
  CORNER:      "🚩",
  MAIDEN:      "0️⃣",
};

export default function Notifications() {
  const notifications = useSelector(selectNotifications);
  const dispatch = useDispatch();

  useEffect(() => {
    if (notifications.length === 0) return;
    const t = setTimeout(() => dispatch(dismissNotification(notifications[0].id)), 4500);
    return () => clearTimeout(t);
  }, [notifications, dispatch]);

  if (notifications.length === 0) return null;

  return (
    <div style={{ position:"fixed", top:80, right:12, zIndex:100, display:"flex", flexDirection:"column", gap:8, maxWidth:280 }}>
      {notifications.map(n => (
        <div key={n.id} className="slide-in-right" onClick={() => dispatch(dismissNotification(n.id))}
          style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px",
            background:"var(--pitch-900)", border:"1px solid rgba(0,255,135,0.22)",
            borderRadius:12, boxShadow:"0 4px 24px rgba(0,255,135,0.12)",
            cursor:"pointer", userSelect:"none" }}>
          <span style={{ fontSize:"1.6rem", flexShrink:0 }}>{eventEmoji[n.event?.type] || "📡"}</span>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:"0.62rem", fontWeight:800, fontFamily:"'JetBrains Mono',monospace",
              color:"var(--neon-green)", letterSpacing:"0.15em", textTransform:"uppercase" }}>
              {n.event?.label || n.event?.type}
            </div>
            <div style={{ fontSize:"0.85rem", fontWeight:600, color:"#f0f0f0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {n.event?.player}
            </div>
            <div style={{ fontSize:"0.65rem", color:"#555" }}>Match {n.matchId?.replace("m","#")}</div>
          </div>
          <span style={{ color:"#444", fontSize:"0.75rem", flexShrink:0 }}>✕</span>
        </div>
      ))}
    </div>
  );
}

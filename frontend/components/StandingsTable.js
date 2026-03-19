import { useGetStandingsQuery } from "../store/sportsApi";
import { useState } from "react";

export default function StandingsTable() {
  const { data: standings, isLoading } = useGetStandingsQuery();
  const [sport, setSport] = useState("football");

  if (isLoading) return (
    <div style={{ borderRadius:12, border:"1px solid rgba(255,255,255,0.07)", background:"rgba(4,20,4,0.65)", padding:16 }}>
      {[...Array(4)].map((_,i) => (
        <div key={i} style={{ height:32, background:"rgba(255,255,255,0.04)", borderRadius:6, marginBottom:6, animation:"live-pulse 1.2s ease-in-out infinite" }}></div>
      ))}
    </div>
  );

  const rows = standings?.[sport] || [];

  return (
    <div style={{ borderRadius:12, border:"1px solid rgba(255,255,255,0.07)", background:"rgba(4,20,4,0.65)", overflow:"hidden" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 14px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <span style={{ fontSize:"0.7rem", fontWeight:700, color:"#555", letterSpacing:"0.12em", textTransform:"uppercase", fontFamily:"'JetBrains Mono',monospace" }}>
          Standings
        </span>
        <div style={{ display:"flex", gap:4 }}>
          {["football","cricket"].map(s => (
            <button key={s} onClick={() => setSport(s)}
              style={{ fontSize:"0.7rem", padding:"3px 9px", borderRadius:5, cursor:"pointer", fontWeight:600, border:"none",
                background: sport === s ? "rgba(0,255,135,0.15)" : "transparent",
                color:       sport === s ? "var(--neon-green)" : "#555",
                outline:     sport === s ? "1px solid rgba(0,255,135,0.3)" : "none",
              }}>
              {s === "football" ? "⚽" : "🏏"} {s.charAt(0).toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.78rem" }}>
          <thead>
            <tr style={{ borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
              {["#","Team","P","W","L", sport==="football"?"D":"NRR","PTS"].map(h => (
                <th key={h} style={{ padding:"6px 10px", textAlign: h==="Team"?"left":"center",
                  fontSize:"0.62rem", fontFamily:"'JetBrains Mono',monospace", color:"#444", fontWeight:600,
                  color: h==="PTS" ? "var(--neon-green)" : "#444" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row,i) => (
              <tr key={i} style={{ borderBottom:"1px solid rgba(255,255,255,0.03)",
                background: i<2 ? "rgba(0,255,135,0.025)" : "transparent" }}>
                <td style={{ padding:"8px 10px", textAlign:"center" }}>
                  <span style={{ fontSize:"0.72rem", fontWeight:800, fontFamily:"'JetBrains Mono',monospace",
                    color: i===0?"var(--neon-green)":i===1?"var(--neon-lime)":"#555" }}>{row.position}</span>
                </td>
                <td style={{ padding:"8px 10px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <span style={{ fontSize:"1rem" }}>{row.team?.logo}</span>
                    <span style={{ fontWeight:600, color:"rgba(240,240,240,0.85)", fontSize:"0.75rem" }}>{row.team?.shortName}</span>
                  </div>
                </td>
                <td style={{ textAlign:"center", padding:"8px 6px", color:"#666", fontFamily:"'JetBrains Mono',monospace", fontSize:"0.72rem" }}>
                  {row.played}
                </td>
                <td style={{ textAlign:"center", padding:"8px 6px", color:"#ccc", fontFamily:"'JetBrains Mono',monospace", fontSize:"0.72rem" }}>
                  {row.won}
                </td>
                <td style={{ textAlign:"center", padding:"8px 6px", color:"#666", fontFamily:"'JetBrains Mono',monospace", fontSize:"0.72rem" }}>
                  {row.lost}
                </td>
                <td style={{ textAlign:"center", padding:"8px 6px", fontFamily:"'JetBrains Mono',monospace", fontSize:"0.72rem",
                  color: sport==="football" ? "#666" : (row.nrr?.startsWith("+")?"var(--neon-green)":"var(--neon-red)") }}>
                  {sport==="football" ? row.drawn : row.nrr}
                </td>
                <td style={{ textAlign:"center", padding:"8px 10px", fontFamily:"'JetBrains Mono',monospace", fontSize:"0.75rem",
                  fontWeight:800, color:"var(--neon-green)" }}>
                  {sport==="football" ? row.points : row.pts}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

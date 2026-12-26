"use client"
import { useState } from "react"
import useSWR from "swr"

const load = async (url) => {
  const res = await fetch(url)
  const data = await res.json()
  if (!res.ok) throw new Error(data.error)
  return data
}

export default function Leaderboard() {
  const { data, error } = useSWR("/api/leaderboard", load)
  const [query, setQuery] = useState("")
  if (error) return <p role="alert">{error.message}</p>
  if (!data) return <p>Loading leaderboard…</p>
  const me = data.rows.find((r) => r.you)
  const badges = [["First lesson", me?.lessons >= 1], ["10 lessons", me?.lessons >= 10], ["5 focus hours", me?.minutes >= 300], ["Top 10", me?.points > 0 && me.rank <= 10]]
  const rows = data.rows.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
  return <>
    <div className="page-heading"><div><h1>Leaderboard</h1><p className="page-subtitle">50 points per lesson, 1 point per focus minute.</p></div></div>
    <ol className="podium">{data.rows.slice(0, 3).map((r, i) => <li key={i}><b>#{r.rank}</b><strong>{r.name}</strong><span>{r.points} points</span></li>)}</ol>
    <div className="badges">{badges.map(([label, earned]) => <span key={label} className={earned ? "earned" : ""}>{label}{earned ? " ✓" : " (locked)"}</span>)}</div>
    <section className="panel board">
      <input className="board-search" aria-label="Search students" placeholder="Search students" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="table-wrap"><table className="data-table"><thead><tr><th>Rank</th><th>Student</th><th>Lessons</th><th>Focus minutes</th><th>Points</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.rank} className={r.you ? "me" : ""}><td>{r.rank}</td><td>{r.name}{r.you ? " (you)" : ""}</td><td>{r.lessons}</td><td>{r.minutes}</td><td>{r.points}</td></tr>)}</tbody></table></div>
      {!rows.length && <p>No student matches that name.</p>}
    </section>
  </>
}

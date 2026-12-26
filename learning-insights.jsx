"use client"

import { BarChart3, BrainCircuit, Clock3, Flame, Trophy } from "lucide-react"

function formatMinutes(seconds) {
  const minutes = Math.round(seconds / 60)
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`
}

function longestStreak(dates) {
  const sorted = [...new Set(dates)].sort()
  let best = 0
  let current = 0
  let previous = null
  for (const date of sorted) {
    const day = new Date(`${date}T12:00:00`)
    current = previous && (day - previous) / 86400000 === 1 ? current + 1 : 1
    best = Math.max(best, current)
    previous = day
  }
  return best
}

function currentStreak(dates) {
  const set = new Set(dates)
  const cursor = new Date()
  if (!set.has(cursor.toLocaleDateString("en-CA"))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (set.has(cursor.toLocaleDateString("en-CA"))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export default function LearningInsights({ sessions, attendance, courses, flashcards, tasks }) {
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (13 - index))
    const key = date.toLocaleDateString("en-CA")
    const seconds = sessions.filter((session) => new Date(session.completedAt).toLocaleDateString("en-CA") === key).reduce((sum, session) => sum + (Number(session.seconds) || 0), 0)
    return { key, label: date.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2), day: date.getDate(), seconds }
  })
  const maxSeconds = Math.max(...days.map((day) => day.seconds), 1)
  const totalSeconds = sessions.reduce((sum, session) => sum + (Number(session.seconds) || 0), 0)
  const byCourse = courses.map((course) => ({
    course,
    seconds: sessions.filter((session) => Number(session.courseId) === course.id).reduce((sum, session) => sum + (Number(session.seconds) || 0), 0),
  })).sort((a, b) => b.seconds - a.seconds)
  const courseMax = Math.max(...byCourse.map((item) => item.seconds), 1)
  const dueCards = flashcards.filter((card) => !card.dueAt || new Date(card.dueAt) <= new Date()).length
  const completionRate = tasks.length ? Math.round(tasks.filter((task) => task.done).length / tasks.length * 100) : 0

  return <>
    <div className="page-heading"><div><p className="eyebrow">Understand your habits</p><h1>Learning insights</h1><p className="page-subtitle">Trends from your focus sessions, attendance, review queue and assignments.</p></div><span className="pill"><BarChart3 size={13} /> Last 14 days</span></div>
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-top"><span>Total focus time</span><span className="stat-icon"><Clock3 size={16} /></span></div><div className="stat-value">{formatMinutes(totalSeconds)}</div><div className="stat-foot">{sessions.length} sessions recorded</div></div>
      <div className="stat-card"><div className="stat-top"><span>Current streak</span><span className="stat-icon"><Flame size={16} /></span></div><div className="stat-value">{currentStreak(attendance)} days</div><div className="stat-foot">Best streak: {longestStreak(attendance)} days</div></div>
      <div className="stat-card"><div className="stat-top"><span>Cards due</span><span className="stat-icon"><BrainCircuit size={16} /></span></div><div className="stat-value">{dueCards}</div><div className="stat-foot">Of {flashcards.length} study cards</div></div>
      <div className="stat-card"><div className="stat-top"><span>Assignment rate</span><span className="stat-icon"><Trophy size={16} /></span></div><div className="stat-value">{completionRate}%</div><div className="stat-foot">Of assignments completed</div></div>
    </div>
    <div className="insights-grid">
      <section className="panel">
        <div className="panel-head"><div><h2 className="panel-title">Daily focus minutes</h2><p className="panel-caption">Minutes studied per day</p></div></div>
        <div className="insight-bars" role="list" aria-label="Daily focus minutes for the last 14 days">
          {days.map((day) => <div className="insight-bar" role="listitem" key={day.key} aria-label={`${day.key}: ${Math.round(day.seconds / 60)} minutes`}>
            <span className="insight-bar-value">{day.seconds ? Math.round(day.seconds / 60) : ""}</span>
            <span className="insight-bar-track"><span className={`insight-bar-fill ${attendance.includes(day.key) ? "is-attended" : ""}`} style={{ height: `${Math.max(day.seconds ? 6 : 0, day.seconds / maxSeconds * 100)}%` }} /></span>
            <span className="insight-bar-label">{day.label}<small>{day.day}</small></span>
          </div>)}
        </div>
      </section>
      <section className="panel">
        <div className="panel-head"><div><h2 className="panel-title">Time by course</h2><p className="panel-caption">Where your focus goes</p></div></div>
        {byCourse.length ? <div className="progress-chart-list">{byCourse.map(({ course, seconds }) => <div className="progress-chart-row" key={course.id}><div className="progress-chart-copy"><span>{course.title}</span><strong>{formatMinutes(seconds)}</strong></div><div className="progress-chart-track"><span style={{ width: `${seconds / courseMax * 100}%` }} /></div></div>)}</div> : <div className="empty-state">Enroll in a course to see this breakdown.</div>}
      </section>
    </div>
  </>
}

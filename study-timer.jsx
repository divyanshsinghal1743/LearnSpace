"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"
import { BookOpen, CalendarDays, CheckCircle2, Clock3, Pause, Play, RotateCcw } from "lucide-react"

const presets = [15, 25, 45, 60]

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0")
  const seconds = (totalSeconds % 60).toString().padStart(2, "0")
  return `${minutes}:${seconds}`
}

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

function getSessionSeconds(sessions, predicate = () => true) {
  return sessions.reduce((total, session) => total + (predicate(session) ? Number(session.seconds) || 0 : 0), 0)
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  if (!minutes) return `${remainder} sec`
  return remainder ? `${minutes} min ${remainder} sec` : `${minutes} min`
}

export default function StudyTimer({ courses, sessions, onSave }) {
  const [duration, setDuration] = useState(25)
  const [remaining, setRemaining] = useState(25 * 60)
  const [endAt, setEndAt] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState("")
  const [running, setRunning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const saveRef = useRef(onSave)
  const savingRef = useRef(false)
  saveRef.current = onSave

  useEffect(() => {
    if (!running || !endAt) return undefined
    const interval = window.setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((endAt - Date.now()) / 1000)))
    }, 250)
    return () => window.clearInterval(interval)
  }, [running, endAt])

  async function saveSession(seconds) {
    if (savingRef.current) return
    if (seconds < 30) {
      setRunning(false)
      setMessage("Study for at least 30 seconds to save a session.")
      return
    }
    savingRef.current = true
    setSaving(true)
    setRunning(false)
    setEndAt(null)
    setMessage("")
    try {
      const saved = await saveRef.current({ seconds, courseId: selectedCourse ? Number(selectedCourse) : null })
      if (saved) {
        setRemaining(duration * 60)
        setMessage("Session saved to your learning history.")
      } else {
        setMessage("Could not save this session. Please try again.")
      }
    } catch {
      setMessage("Could not save this session. Please try again.")
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const completeTimedSession = useEffectEvent(() => saveSession(duration * 60))

  useEffect(() => {
    if (running && remaining === 0) completeTimedSession()
  }, [running, remaining])

  const now = new Date()
  const today = localDateKey(now)
  const weekStart = new Date(now)
  weekStart.setHours(0, 0, 0, 0)
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  const todaySeconds = getSessionSeconds(sessions, (session) => localDateKey(new Date(session.completedAt)) === today)
  const weekSeconds = getSessionSeconds(sessions, (session) => new Date(session.completedAt) >= weekStart)
  const longestSession = sessions.reduce((longest, session) => Math.max(longest, Number(session.seconds) || 0), 0)
  const orderedSessions = [...sessions].sort((first, second) => new Date(second.completedAt) - new Date(first.completedAt)).slice(0, 8)
  const elapsed = duration * 60 - remaining
  const progress = duration ? (elapsed / (duration * 60)) * 100 : 0

  function selectDuration(minutes) {
    if (running || saving) return
    setDuration(minutes)
    setRemaining(minutes * 60)
    setMessage("")
  }

  return <div className="focus-studio">
    <div className="stats-grid focus-stats">
      <div className="stat-card"><div className="stat-top"><span>Focused today</span><span className="stat-icon"><CalendarDays size={16} /></span></div><div className="stat-value">{Math.floor(todaySeconds / 60)} <small>min</small></div><div className="stat-foot">Recorded study time</div></div>
      <div className="stat-card"><div className="stat-top"><span>This week</span><span className="stat-icon"><Clock3 size={16} /></span></div><div className="stat-value">{Math.floor(weekSeconds / 60)} <small>min</small></div><div className="stat-foot">Since Monday</div></div>
      <div className="stat-card"><div className="stat-top"><span>Sessions logged</span><span className="stat-icon"><CheckCircle2 size={16} /></span></div><div className="stat-value">{sessions.length}</div><div className="stat-foot">Saved to your account</div></div>
      <div className="stat-card"><div className="stat-top"><span>Longest session</span><span className="stat-icon"><BookOpen size={16} /></span></div><div className="stat-value">{Math.floor(longestSession / 60)} <small>min</small></div><div className="stat-foot">Your personal best</div></div>
    </div>

    <div className="focus-layout">
      <section className="panel focus-timer-panel" aria-labelledby="focus-timer-title">
        <div className="panel-head"><div><p className="eyebrow">A little focus goes a long way</p><h2 className="panel-title" id="focus-timer-title">Focus session</h2><p className="panel-caption">Choose a course and give it your full attention.</p></div><span className="focus-live"><span className={running ? "is-active" : ""} /> {running ? "In session" : "Ready when you are"}</span></div>
        <div className="focus-clock-wrap">
          <div className={`focus-clock ${running ? "is-running" : ""}`} role="timer" aria-label={`${Math.floor(remaining / 60)} minutes and ${remaining % 60} seconds remaining`} aria-live="off">
            <span className="focus-clock-time font-mono">{formatTime(remaining)}</span>
            <span className="focus-clock-caption">{running ? "STAY WITH THIS MOMENT" : `${duration} MINUTE FOCUS`}</span>
          </div>
          <div className="focus-progress" aria-label={`${Math.round(progress)} percent complete`}><span style={{ width: `${progress}%` }} /></div>
        </div>
        <div className="focus-presets" aria-label="Session length">
          {presets.map((minutes) => <button key={minutes} className={`filter-chip ${duration === minutes ? "active" : ""}`} type="button" aria-pressed={duration === minutes} disabled={running || saving} onClick={() => selectDuration(minutes)}>{minutes} min</button>)}
        </div>
        <div className="focus-form-row">
          <label className="form-field" htmlFor="focus-course">Study course <select id="focus-course" value={selectedCourse} onChange={(event) => setSelectedCourse(event.target.value)} disabled={running || saving}><option value="">Independent study</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
        </div>
        <div className="focus-actions">
          {!running ? <button className="btn btn-primary" type="button" disabled={saving || remaining === 0} onClick={() => { setMessage(""); setEndAt(Date.now() + remaining * 1000); setRunning(true) }}><Play size={15} /> {elapsed > 0 ? "Resume session" : "Start focus session"}</button> : <button className="btn btn-primary" type="button" onClick={() => { setRemaining(Math.max(0, Math.ceil((endAt - Date.now()) / 1000))); setEndAt(null); setRunning(false) }}><Pause size={15} /> Pause</button>}
          {elapsed >= 30 && <button className="btn btn-light" type="button" disabled={saving} onClick={() => void saveSession(elapsed)}>{saving ? "Saving…" : "Finish and save"}</button>}
          {!running && elapsed > 0 && <button className="icon-btn" type="button" aria-label="Reset timer" disabled={saving} onClick={() => { setRemaining(duration * 60); setMessage("") }}><RotateCcw size={15} /></button>}
        </div>
        {message && <p className="focus-message" role="status">{message}</p>}
      </section>

      <section className="panel focus-history-panel" aria-labelledby="focus-history-title">
        <div className="panel-head"><div><h2 className="panel-title" id="focus-history-title">Recent sessions</h2><p className="panel-caption">Your latest completed focus blocks</p></div><span className="pill">{sessions.length} total</span></div>
        {orderedSessions.length ? <ul className="focus-session-list">{orderedSessions.map((session) => {
          const course = courses.find((item) => item.id === session.courseId)
          const completedAt = new Date(session.completedAt)
          const dateLabel = Number.isNaN(completedAt.getTime()) ? "Date unavailable" : completedAt.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
          return <li className="focus-session-row" key={session.id}><span className="focus-session-mark"><CheckCircle2 size={16} /></span><span className="focus-session-copy"><strong>{course?.title || "Independent study"}</strong><small>{dateLabel}</small></span><span className="focus-session-duration font-mono">{formatDuration(Number(session.seconds) || 0)}</span></li>
        })}</ul> : <div className="empty-state focus-empty">Your first focus block will show up here after you save a session.</div>}
        <div className="focus-history-note"><Clock3 size={14} /><span>Sessions are private to your account and stored with your learning progress.</span></div>
      </section>
    </div>
  </div>
}

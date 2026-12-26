"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Activity, Award, Trophy, MessageCircle, Bell, BookOpen, Bookmark, BrainCircuit, CalendarDays, Check, CheckCircle2, ChevronRight, CircleHelp, Clock3, Code2, Compass, CreditCard, FileText, BarChart3, Receipt, Tag, Flame, ExternalLink, GraduationCap, LayoutDashboard, LibraryBig, ListChecks, LogOut, Menu, Play, Plus, QrCode, Search, Settings2, ShieldCheck, Sparkles, Target, Users, X } from "lucide-react"
import { authClient } from "../lib/auth-client"
import SmartReview from "./smart-review"
import dynamic from "next/dynamic"
import ChangePassword from "./change-password"
import StudyTimer from "./study-timer"
import BillingHistory from "./billing-history"
import Certificates from "./certificates"
import LearningInsights from "./learning-insights"
import { defaultWorkspace, initialTasks, seedCourses } from "../lib/workspace-defaults"
import { practiceQuestionsByCategory } from "../lib/course-content"

function getCourseQuestions(course) {
  if (course?.title === "Database Systems") return practiceQuestionsByCategory.Database
  return practiceQuestionsByCategory[course?.category] || []
}

const categories = ["All courses", "Development", "Data science", "Design", "Technology", "Business"]
const loading = () => <p role="status">Loading…</p>
const Community = dynamic(() => import("./community"), { loading })
const Leaderboard = dynamic(() => import("./leaderboard"), { loading })

const nav = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My learning", icon: LibraryBig },
  { label: "Explore courses", icon: Compass },
  { label: "Saved courses", icon: Bookmark },
  { label: "Assignments", icon: ListChecks, },
  { label: "Attendance", icon: CalendarDays },
  { label: "Focus studio", icon: Clock3 },
  { label: "Smart review", icon: BrainCircuit },
  { label: "Learning insights", icon: BarChart3 },
  { label: "Community", icon: MessageCircle },
  { label: "Leaderboard", icon: Trophy },
  { label: "Certificates", icon: Award },
  { label: "Billing", icon: Receipt },
]

function IconButton({ label, onClick, children, className = "" }) {
  return <button className={`icon-btn ${className}`} aria-label={label} onClick={onClick}>{children}</button>
}
function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(amount) || 0)
}
function taskIsOverdue(task) {
  if (task.done || !task.dueDate) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(`${task.dueDate}T00:00:00`) < today
}
function formatTaskDueDate(task) {
  if (!task.dueDate) return task.due || "No due date"
  return new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}

function CourseCard({ course, onOpen, onEnroll, enrolled, saved, onToggleSave }) {
  const Icon = course.category === "Development" ? Code2 : course.category === "Design" ? Sparkles : course.category === "Business" ? Target : BookOpen
  return <article className="course-card">
    <button className={`course-art ${course.color}`} onClick={() => onOpen(course)} aria-label={`Open ${course.title}`}>
      <span className="course-art-icon"><Icon size={20} /></span><span className="course-art-code">{course.category}</span><span className="course-price-tag">{course.price > 0 ? formatINR(course.price) : "Free"}</span>
    </button>
    <div className="course-content">
      <span className="course-category">{course.category} · {course.level}</span>
      <h3 className="course-title">{course.title}</h3>
      <div className="course-instructor">{course.instructor} <span aria-hidden="true">·</span> {course.duration}</div>
      <div className="progress-line" aria-label={`${course.progress}% complete`}><span className="progress-fill" style={{ width: `${course.progress}%` }} /></div>
      <div className="course-footer"><span>{course.progress ? `${course.progress}% complete` : `${course.lessons.length} lessons`}</span><span>{course.progress ? `${Math.round(course.lessons.length * course.progress / 100)} / ${course.lessons.length} lessons` : course.tag}</span></div>
      <div className="course-actions"><span className={`pill ${course.progress === 100 ? "pill-green" : ""}`}>{course.progress === 100 ? "Completed" : enrolled ? course.progress ? "In progress" : "Enrolled" : course.tag}</span>
        <div className="course-action-buttons"><button type="button" className={`course-save ${saved ? "is-saved" : ""}`} onClick={() => onToggleSave(course)} aria-label={saved ? `Remove ${course.title} from saved courses` : `Save ${course.title}`} aria-pressed={saved}><Bookmark size={15} fill={saved ? "currentColor" : "none"} /></button>{enrolled ? <button className="btn btn-light btn-small" onClick={() => onOpen(course)}>{course.progress ? "Continue" : "Start course"}<ChevronRight size={14} /></button> : <button className="btn btn-primary btn-small" onClick={() => onEnroll(course)}>{course.price > 0 ? "View checkout" : <><Plus size={13} /> Enroll free</>}</button>}</div>
      </div>
    </div>
  </article>
}
function StatCard({ icon: Icon, label, value, caption }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={16} /></span></div><div className="stat-value">{value}</div><div className="stat-foot">{caption}</div></div>
}
function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal" role="dialog" aria-modal="true" aria-label={title}><div className="modal-head"><h2 className="modal-title">{title}</h2><IconButton label="Close dialog" onClick={onClose}><X size={17} /></IconButton></div><div className="modal-body">{children}</div></section></div>
}

export default function CourseWorkspace({ user }) {
  const router = useRouter()
  const displayName = user?.name?.trim() || user?.email || "Learner"
  const firstName = displayName.split(/\s+/)[0]
  const userInitials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
  const [page, setPage] = useState("Overview")
  const { data: workspaceData, error: workspaceError, isLoading, mutate: mutateWorkspace } = useSWR("/api/workspace", async (url) => {
    const response = await fetch(url, { cache: "no-store" })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || "Could not load your learning workspace.")
    return result
  }, { fallbackData: defaultWorkspace, revalidateOnFocus: false, dedupingInterval: 10000 })
  const courses = workspaceData?.courses ?? seedCourses
  const enrolled = workspaceData?.enrolled ?? defaultWorkspace.enrolled
  const savedCourses = workspaceData?.savedCourses ?? []
  const notes = workspaceData?.notes ?? {}
  const completedLessonMap = workspaceData?.completedLessons ?? defaultWorkspace.completedLessons
  const tasks = workspaceData?.tasks ?? initialTasks
  const attendance = workspaceData?.attendance ?? []
  const absences = workspaceData?.absences ?? []
  const studySessions = workspaceData?.studySessions ?? []
  const flashcards = workspaceData?.flashcards ?? []
  const [filter, setFilter] = useState("All courses")
  const [taskFilter, setTaskFilter] = useState("All")
  const [query, setQuery] = useState("")
  const [activeCourse, setActiveCourse] = useState(null)
  const [modal, setModal] = useState("")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toast, setToast] = useState("")
  const [lessonIndex, setLessonIndex] = useState(0)
  const [courseNote, setCourseNote] = useState("")
  const [quizAnswer, setQuizAnswer] = useState({})
  const [quizScore, setQuizScore] = useState(null)
  const [quizSubmitting, setQuizSubmitting] = useState(false)
  const [videoWatched, setVideoWatched] = useState(false)
  const [practiceFeedback, setPracticeFeedback] = useState("")
  const [checkoutRequestId, setCheckoutRequestId] = useState("")
  const [checkoutError, setCheckoutError] = useState("")
  const [upiReference, setUpiReference] = useState("")
  const [upiSubmitting, setUpiSubmitting] = useState(false)
  const [upiSubmitted, setUpiSubmitted] = useState(false)
  const [couponInput, setCouponInput] = useState("")
  const [quote, setQuote] = useState(null)
  const [quoteBusy, setQuoteBusy] = useState(false)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(""), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const visibleCourses = useMemo(() => courses.filter((course) => {
    const matchCategory = filter === "All courses" || course.category === filter
    const matchQuery = `${course.title} ${course.instructor} ${course.category}`.toLowerCase().includes(query.toLowerCase())
    return matchCategory && matchQuery
  }), [courses, filter, query])
  const filteredTasks = useMemo(() => tasks.filter((task) => {
    if (taskFilter === "Open") return !task.done
    if (taskFilter === "Completed") return task.done
    if (taskFilter === "Overdue") return taskIsOverdue(task)
    return true
  }).sort((first, second) => {
    if (!first.dueDate) return second.dueDate ? 1 : 0
    if (!second.dueDate) return -1
    return first.dueDate.localeCompare(second.dueDate)
  }), [tasks, taskFilter])
  const myCourses = courses.filter((course) => enrolled.includes(course.id))
  const savedCourseList = courses.filter((course) => savedCourses.includes(course.id))
  const continueCourse = myCourses.filter((course) => course.progress < 100).sort((first, second) => second.progress - first.progress)[0]
  const completedLessons = myCourses.reduce((sum, course) => sum + Math.round(course.lessons.length * course.progress / 100), 0)
  const averageProgress = myCourses.length ? Math.round(myCourses.reduce((sum, course) => sum + course.progress, 0) / myCourses.length) : 0
  const completedTasks = tasks.filter((task) => task.done).length
  const activeCompletedLessons = activeCourse
    ? [...new Set([
        ...Array.from({ length: Math.round(activeCourse.lessons.length * activeCourse.progress / 100) }, (_, index) => index),
        ...(Array.isArray(completedLessonMap[activeCourse.id]) ? completedLessonMap[activeCourse.id] : []),
      ].map(Number))]
    : []
  const practiceQuestions = getCourseQuestions(activeCourse)
  const practiceTestQuestions = practiceQuestions.length
    ? Array.from({ length: Math.min(3, practiceQuestions.length) }, (_, offset) => {
        const questionIndex = (lessonIndex + offset) % practiceQuestions.length
        return { questionIndex, question: practiceQuestions[questionIndex] }
      })
    : []
  const weekdayLabels = ["M", "T", "W", "T", "F", "S", "S"]
  const currentWeek = weekdayLabels.map((label, index) => {
    const today = new Date()
    const dayOffset = ((today.getDay() + 6) % 7 - index + 7) % 7
    const date = new Date(today)
    date.setDate(today.getDate() - dayOffset)
    return { label, date: date.toLocaleDateString("en-CA") }
  })
  const weekStart = new Date()
  weekStart.setHours(0, 0, 0, 0)
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7))
  const weeklyStudySeconds = studySessions.reduce((total, session) => {
    const completedAt = new Date(session.completedAt)
    return completedAt >= weekStart && completedAt <= new Date() ? total + (Number(session.seconds) || 0) : total
  }, 0)
  const weeklyGoalSeconds = 5 * 60 * 60
  const weeklyGoalProgress = Math.min(100, Math.round(weeklyStudySeconds / weeklyGoalSeconds * 100))

  const [saving, setSaving] = useState(0)
  function notify(message) { setToast(message) }
  async function saveWorkspaceAction(action) {
    // Show simple toggles immediately, then confirm with the server.
    if (action.action === "toggleSavedCourse") {
      void mutateWorkspace((current) => ({ ...current, savedCourses: savedCourses.includes(action.courseId) ? savedCourses.filter((id) => id !== action.courseId) : [...savedCourses, action.courseId] }), { revalidate: false })
    } else if (action.action === "toggleTask") {
      void mutateWorkspace((current) => ({ ...current, tasks: tasks.map((task) => task.id === action.taskId ? { ...task, done: !task.done } : task) }), { revalidate: false })
    }
    setSaving((n) => n + 1)
    try {
      const response = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Could not save your changes.")
      await mutateWorkspace(result, { revalidate: false })
      return true
    } catch (error) {
      void mutateWorkspace()
      notify(error.message || "Could not save your changes to MongoDB Atlas.")
      return false
    }
    finally {
      setSaving((n) => n - 1)
    }
  }
  function enroll(course) {
    if (course.price > 0) {
      setActiveCourse(course)
      setCheckoutRequestId("")
      setCheckoutError("")
      setUpiReference("")
      setUpiSubmitted(false)
      setCouponInput("")
      setQuote(null)
      setModal("payment")
      return
    }
    if (!enrolled.includes(course.id)) void saveWorkspaceAction({ action: "enroll", courseId: course.id }).then((saved) => saved && notify(`You are enrolled in ${course.title}.`))
  }
  async function applyCouponCode(event) {
    event?.preventDefault()
    if (!activeCourse || quoteBusy) return
    const code = couponInput.trim()
    if (!code) { setQuote(null); return }
    setQuoteBusy(true)
    setCheckoutError("")
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "quote", courseId: activeCourse.id, coupon: code }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Could not apply that coupon.")
      setQuote(result)
      setCheckoutRequestId("")
      notify(`${result.coupon} applied. You save ${formatINR(result.discount)}.`)
    } catch (error) {
      setQuote(null)
      setCheckoutError(error.message || "Could not apply that coupon.")
    } finally {
      setQuoteBusy(false)
    }
  }
  function removeCoupon() {
    setQuote(null)
    setCouponInput("")
    setCheckoutRequestId("")
  }
  async function submitUpiPayment() {
    if (!activeCourse || upiSubmitting || upiSubmitted) return
    const transactionReference = upiReference.trim()
    if (!/^\d{12}$/.test(transactionReference)) {
      setCheckoutError("Enter the 12-digit UPI reference (UTR) from your payment receipt.")
      return
    }
    const requestId = checkoutRequestId || window.crypto.randomUUID()
    setCheckoutRequestId(requestId)
    setUpiSubmitting(true)
    setCheckoutError("")
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_upi", courseId: activeCourse.id, requestId, transactionReference, coupon: quote?.coupon || "" }),
      })
      const result = await response.json()
      if (!response.ok || result.status !== "pending_manual_verification") throw new Error(result.error || "Could not submit your payment reference.")
      setUpiSubmitted(true)
    } catch (error) {
      setCheckoutError(error.message || "Could not submit your payment reference. Please try again.")
    } finally {
      setUpiSubmitting(false)
    }
  }
  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText("8130266261@ptyes")
      notify("UPI ID copied.")
    } catch {
      setCheckoutError("Copy is unavailable here. Enter 8130266261@ptyes in your UPI app.")
    }
  }
  async function addFlashcard(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const saved = await saveWorkspaceAction({ action: "createFlashcard", courseId: Number(form.get("courseId")), front: String(form.get("front") || "").trim(), back: String(form.get("back") || "").trim() })
    if (saved) { setModal(""); notify("Study card added to your review queue.") }
  }
  async function rateFlashcard(flashcardId, rating) {
    const saved = await saveWorkspaceAction({ action: "reviewFlashcard", flashcardId, rating })
    if (saved) notify(rating === "again" ? "Card scheduled to return in 10 minutes." : "Review saved. Your next interval is scheduled.")
    return saved
  }
  function toggleSavedCourse(course) {
    const wasSaved = savedCourses.includes(course.id)
    void saveWorkspaceAction({ action: "toggleSavedCourse", courseId: course.id }).then((saved) => saved && notify(wasSaved ? "Course removed from your saved list." : "Course saved for later."))
  }
  async function signOutFromWorkspace() {
    await authClient.signOut()
    router.replace("/sign-in")
    router.refresh()
  }
  function openCourse(course) {
    if (course.price > 0 && !enrolled.includes(course.id)) {
      setActiveCourse(course)
      setCheckoutRequestId("")
      setCheckoutError("")
      setUpiReference("")
      setUpiSubmitted(false)
      setCouponInput("")
      setQuote(null)
      setModal("payment")
      return
    }
    setActiveCourse(course)
    setCourseNote(notes[course.id] || "")
    setLessonIndex(Math.min(Math.floor(course.progress / 100 * course.lessons.length), course.lessons.length - 1))
    setVideoWatched(false)
    setQuizAnswer({})
    setQuizScore(null)
    setPracticeFeedback("")
    setPage("Course details")
  }
  function selectLesson(index) {
    setLessonIndex(index)
    setVideoWatched(false)
    setQuizAnswer({})
    setQuizScore(null)
    setPracticeFeedback("")
  }
  function beginPracticeTest() {
    if (!enrolled.includes(activeCourse?.id) || !videoWatched) return
    setQuizAnswer({})
    setQuizScore(null)
    setPracticeFeedback("")
    setModal("quiz")
  }
  async function submitPracticeAnswer() {
    if (!activeCourse || practiceTestQuestions.some(({ questionIndex }) => !Number.isSafeInteger(quizAnswer[questionIndex]))) return
    setQuizSubmitting(true)
    try {
      const response = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submitPracticeAnswer", courseId: activeCourse.id, lessonIndex, answers: practiceTestQuestions.map(({ questionIndex }) => quizAnswer[questionIndex]) }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Could not submit your practice answer.")
      const { quizResult, ...updatedWorkspace } = result
      await mutateWorkspace(updatedWorkspace, { revalidate: false })
      const updatedCourse = updatedWorkspace.courses.find((course) => course.id === activeCourse.id)
      if (updatedCourse) setActiveCourse(updatedCourse)
      setQuizScore(quizResult)
      setPracticeFeedback(quizResult?.passed ? "Correct — your lesson progress is saved." : "Not quite yet. Review the video and give it another try.")
      if (quizResult?.passed) notify("Practice passed. Your lesson is saved.")
    } catch (error) {
      notify(error.message || "Could not submit your practice answer.")
    } finally {
      setQuizSubmitting(false)
    }
  }
  async function saveCourseNote() {
    if (!activeCourse || !enrolled.includes(activeCourse.id)) return
    const saved = await saveWorkspaceAction({ action: "updateCourseNote", courseId: activeCourse.id, note: courseNote })
    if (saved) notify("Your study notes have been saved.")
  }
  async function saveStudySession(session) {
    const saved = await saveWorkspaceAction({ action: "recordStudySession", ...session })
    if (saved) notify("Focus session saved to your learning history.")
    return saved
  }
  function navTo(label) { setPage(label); setMobileOpen(false); setActiveCourse(null) }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "is-open" : ""}`}>
      <div className="brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><span className="brand-name">LearnSpace</span><span className="brand-sub">Learning workspace</span></span></div>
      <div className="side-label">Learning</div>
      <nav className="nav-list" aria-label="Main navigation">{nav.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${page === label ? "active" : ""}`} onClick={() => navTo(label)}><Icon size={17} /><span>{label}</span>{label === "Assignments" && tasks.some((task) => !task.done) && <span className="nav-count">{tasks.filter((task) => !task.done).length}</span>}</button>)}</nav>
      <div className="sidebar-spacer" />
      <div className="side-label">Workspace</div>
      <button className={`nav-item ${page === "Settings" ? "active" : ""}`} onClick={() => navTo("Settings")}><Settings2 size={17} /><span>Settings</span></button>
      <div className="sidebar-profile"><span className="avatar" aria-hidden="true">{userInitials}</span><span className="sidebar-profile-copy"><span className="profile-name">{displayName}</span><span className="profile-role">{user?.email}</span></span></div><button className="sidebar-logout" onClick={() => void signOutFromWorkspace()}><LogOut size={15} /> Sign out</button>
    </aside>
    <main className="main-area">
      {saving > 0 && <div className="saving-bar" role="status" aria-label="Saving" />}
      <header className="topbar">
        <div className="topbar-left"><IconButton label="Open navigation" className="mobile-menu" onClick={() => setMobileOpen((value) => !value)}><Menu size={18} /></IconButton><div className="breadcrumb">Workspace <span aria-hidden="true">/</span> <strong>{page}</strong></div></div>
        <div className="topbar-right"><label className="search-wrap"><Search size={16} /><input className="search-input" aria-label="Search courses" placeholder="Search courses..." value={query} onChange={(event) => setQuery(event.target.value)} /></label><span className={`pill ${workspaceError ? "pill-amber" : ""}`} aria-live="polite" title={workspaceError?.message || "Learning data is stored in MongoDB Atlas"}>{workspaceError ? "Data offline" : isLoading ? "Connecting" : "Atlas synced"}</span><IconButton label="Notifications" onClick={() => notify(`${tasks.filter((task) => !task.done).length} assignments are waiting for you.`)}><Bell size={17} /><span className="dot" /></IconButton><span className="avatar" aria-label={displayName}>{userInitials}</span></div>
      </header>
      <div className="page-wrap">
        {page === "Learning insights" && <LearningInsights sessions={studySessions} attendance={attendance} courses={myCourses} flashcards={flashcards} tasks={tasks} />}
        {page === "Community" && <Community courses={myCourses} />}
        {page === "Leaderboard" && <Leaderboard />}
        {page === "Certificates" && <Certificates courses={myCourses} learnerName={displayName} userId={user?.id || ""} onExplore={() => navTo("Explore courses")} />}
        {page === "Billing" && <BillingHistory />}
        {page === "Smart review" && <SmartReview cards={flashcards} courses={myCourses} onAddCard={() => setModal("flashcard")} onRateCard={rateFlashcard} />}
        {page === "Overview" && <>
          {(workspaceData?.announcements || []).map((item) => <section className="announcement" key={item.id} role="status"><strong>{item.title}</strong><p>{item.message}</p></section>)}
          <div className="page-heading"><div><p className="eyebrow">YOUR LEARNING OVERVIEW</p><h1>{new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening"}, {firstName}</h1><p className="page-subtitle">A little progress each day adds up. Here&apos;s your learning snapshot.</p></div><div className="heading-actions"><button className="btn btn-primary" onClick={() => navTo("Explore courses")}><Compass size={16} /> Explore courses</button><button className="btn btn-light" onClick={() => navTo("Focus studio")}><Clock3 size={16} /> Start a focus session</button></div></div>
          {continueCourse && <section className="continue-card" aria-label="Continue your course"><div className="continue-text"><p className="eyebrow">Pick up where you left off</p><h2>{continueCourse.title}</h2><p>Next lesson · {continueCourse.lessons[Math.min(Math.floor(continueCourse.progress / 100 * continueCourse.lessons.length), continueCourse.lessons.length - 1)]}</p><button className="continue-button" onClick={() => openCourse(continueCourse)}>Continue lesson <ChevronRight size={15} /></button></div><div className="continue-visual"><div className="hero-progress-card"><span className="hero-course-icon"><BookOpen size={18} /></span><span className="hero-progress-label">COURSE PROGRESS</span><strong>{continueCourse.progress}%</strong><div className="hero-progress-track"><span style={{ width: `${continueCourse.progress}%` }} /></div><small>{Math.round(continueCourse.lessons.length * continueCourse.progress / 100)} of {continueCourse.lessons.length} lessons complete</small></div></div></section>}
          <div className="stats-grid"><StatCard icon={LibraryBig} label="Enrolled courses" value={myCourses.length} caption="Your active learning path" /><StatCard icon={Activity} label="Overall progress" value={`${averageProgress}%`} caption="Across your enrolled courses" /><StatCard icon={CheckCircle2} label="Lessons completed" value={completedLessons} caption="Keep your momentum going" /><StatCard icon={Award} label="Attendance days" value={attendance.length} caption="Consistency builds mastery" /></div>
          <section className="panel progress-chart-panel" aria-label="Progress by course"><div className="panel-head"><div><h2 className="panel-title">Your course progress</h2><p className="panel-caption">A clear view of how far you&apos;ve come</p></div><span className="progress-chart-average">{averageProgress}% <small>average</small></span></div>{myCourses.length ? <div className="progress-chart-list">{myCourses.map((course) => <div className="progress-chart-row" key={course.id}><div className="progress-chart-copy"><span>{course.title}</span><strong>{course.progress}%</strong></div><div className="progress-chart-track" role="progressbar" aria-label={`${course.title} progress`} aria-valuenow={course.progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${course.progress}%` }} /></div></div>)}</div> : <div className="empty-state">Enroll in a course to see your learning progress.</div>}</section>
          <div className="content-grid"><section className="panel"><div className="panel-head"><div><h2 className="panel-title">Continue learning</h2><p className="panel-caption">Pick up right where you left off</p></div><button className="text-button" onClick={() => navTo("My learning")}>View all courses <ChevronRight size={13} /></button></div><div className="course-grid">{myCourses.slice(0, 4).map((course) => <CourseCard key={course.id} course={course} enrolled onOpen={openCourse} onEnroll={enroll} saved={savedCourses.includes(course.id)} onToggleSave={toggleSavedCourse} />)}</div>{!myCourses.length && <div className="empty-state">No courses yet. Explore the catalog to get started.</div>}</section>
            <div><section className="panel streak-card"><div className="streak-banner"><div><div className="streak-big">{attendance.length} {attendance.length === 1 ? "day" : "days"}</div><div className="streak-caption">Study days recorded</div></div><Flame className="streak-flame" size={29} /></div><div className="week-row">{currentWeek.map(({ label, date }, index) => <div className="week-day" key={`${label}-${index}`}><span>{label}</span><span className={`week-dot ${attendance.includes(date) ? "done" : ""}`}>{attendance.includes(date) ? <Check size={11} /> : "·"}</span></div>)}</div></section>
              <section className="panel weekly-goal-panel"><div className="panel-head"><div><h2 className="panel-title">Weekly focus goal</h2><p className="panel-caption">A steady five hours of focused study</p></div><span className="stat-icon"><Target size={16} /></span></div><div className="weekly-goal-content"><div className="weekly-goal-value"><strong>{Math.floor(weeklyStudySeconds / 3600)}h {Math.floor((weeklyStudySeconds % 3600) / 60)}m</strong><span>of 5 hours</span></div><div className="progress-line" role="progressbar" aria-label="Weekly study goal progress" aria-valuenow={weeklyGoalProgress} aria-valuemin={0} aria-valuemax={100}><span className="progress-fill" style={{ width: `${weeklyGoalProgress}%` }} /></div><p>{weeklyGoalProgress >= 100 ? "Weekly goal reached. Great work." : `${Math.max(0, Math.ceil((weeklyGoalSeconds - weeklyStudySeconds) / 60))} minutes left to reach your goal`}</p><button className="text-button" onClick={() => navTo("Focus studio")}><Clock3 size={13} /> Start a focus session</button></div></section>
              <section className="panel"><div className="panel-head"><div><h2 className="panel-title">Upcoming assignments</h2><p className="panel-caption">Stay on top of your coursework</p></div><button className="text-button" onClick={() => navTo("Assignments")}>All tasks</button></div><div className="task-list">{tasks.slice(0, 3).map((task) => <div className="task-row" key={task.id}><button className={`task-check ${task.done ? "checked" : ""}`} aria-label={`${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`} onClick={() => void saveWorkspaceAction({ action: "toggleTask", taskId: task.id }).then((saved) => saved && notify("Assignment updated."))}>{task.done && <Check size={12} />}</button><div className="task-text"><div className={task.done ? "task-done" : ""}>{task.title}</div><div className="task-meta">{task.course} · {task.due}</div></div></div>)}</div></section></div>
          </div>
        </>}
        {page === "My learning" && <><div className="page-heading"><div><p className="eyebrow">Your learning path</p><h1>My learning</h1><p className="page-subtitle">Track progress and continue your enrolled courses.</p></div><button className="btn btn-primary" onClick={() => navTo("Explore courses")}><Plus size={16} /> Find a course</button></div><div className="stats-grid"><StatCard icon={BookOpen} label="Enrolled" value={myCourses.length} caption="Courses in your library" /><StatCard icon={Activity} label="Average progress" value={`${averageProgress}%`} caption="Across active courses" /><StatCard icon={CheckCircle2} label="Completed lessons" value={completedLessons} caption="Learning milestones reached" /><StatCard icon={Award} label="Completed courses" value={myCourses.filter((course) => course.progress === 100).length} caption="Certificates ready to celebrate" /></div><div className="explore-grid">{myCourses.map((course) => <CourseCard key={course.id} course={course} enrolled onOpen={openCourse} onEnroll={enroll} saved={savedCourses.includes(course.id)} onToggleSave={toggleSavedCourse} />)}</div>{myCourses.length === 0 && <div className="panel empty-state">Your course library is waiting. <button className="text-button" onClick={() => navTo("Explore courses")}>Browse courses</button></div>}</>}
        {page === "Saved courses" && <><div className="page-heading"><div><p className="eyebrow">Keep good courses close</p><h1>Saved courses</h1><p className="page-subtitle">A short list of courses you want to return to.</p></div><span className="pill">{savedCourseList.length} saved</span></div>{savedCourseList.length ? <div className="explore-grid">{savedCourseList.map((course) => <CourseCard key={course.id} course={course} enrolled={enrolled.includes(course.id)} onOpen={openCourse} onEnroll={enroll} saved onToggleSave={toggleSavedCourse} />)}</div> : <section className="panel empty-state">Your saved list is empty. Browse the catalog and bookmark a course to keep it here.<div><button className="btn btn-primary btn-small" onClick={() => navTo("Explore courses")}><Compass size={14} /> Explore courses</button></div></section>}</>}
        {page === "Explore courses" && <><div className="page-heading"><div><p className="eyebrow">Course catalog</p><h1>Find your next skill</h1><p className="page-subtitle">Explore short, practical courses built for your learning goals.</p></div><span className="pill">{visibleCourses.length} courses</span></div><section className="panel"><div className="panel-head"><div><h2 className="panel-title">Browse all courses</h2><p className="panel-caption">Filter by subject or search the catalog</p></div><span className="pill"><Search size={12} /> {query ? `“${query}”` : "Catalog"}</span></div><div className="filter-row">{categories.map((category) => <button key={category} className={`filter-chip ${filter === category ? "active" : ""}`} onClick={() => setFilter(category)}>{category}</button>)}</div><div className="explore-grid" style={{ padding: "0 18px 18px" }}>{visibleCourses.map((course) => <CourseCard key={course.id} course={course} enrolled={enrolled.includes(course.id)} onOpen={openCourse} onEnroll={enroll} saved={savedCourses.includes(course.id)} onToggleSave={toggleSavedCourse} />)}</div>{visibleCourses.length === 0 && <div className="empty-state">No courses match your search. Try another keyword or category.</div>}</section></>}
        {page === "Course details" && activeCourse && <><div className="page-heading"><div><button className="text-button" onClick={() => navTo("My learning")}>← Back to my learning</button><p className="eyebrow">{activeCourse.category} · {activeCourse.level}</p><h1>{activeCourse.title}</h1><p className="page-subtitle">Taught by {activeCourse.instructor} · {activeCourse.duration}</p></div><span className="pill">{activeCourse.progress}% complete</span></div><div className="detail-layout"><section className="panel"><div className="lesson-player"><iframe className="lesson-player-frame" src={`https://www.youtube-nocookie.com/embed/${activeCourse.videoId}?rel=0`} title={activeCourse.videoTitle || `${activeCourse.title} video lesson`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="lazy" /></div><div className="lesson-video-info"><div className="lesson-video-heading"><span className="eyebrow">VIDEO LESSON · {lessonIndex + 1} OF {activeCourse.lessons.length}</span><h2 className="panel-title">{activeCourse.lessons[lessonIndex]}</h2><p className="panel-caption">{activeCourse.videoTitle} · {activeCourse.videoChannel || "YouTube"}</p></div><a className="video-source-link" href={`https://www.youtube.com/watch?v=${activeCourse.videoId}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open on YouTube</a></div><div className="lesson-video-description"><p>{activeCourse.description}</p><p>Watch the lesson, then take a quick practice question. Your result and course progress are saved to your account.</p></div><div className="lesson-practice-actions">{enrolled.includes(activeCourse.id) ? <><button className="btn btn-light" onClick={() => setVideoWatched(true)} aria-pressed={videoWatched}><CheckCircle2 size={15} /> {videoWatched ? "Video marked as watched" : "I finished watching"}</button><button className="btn btn-primary" onClick={beginPracticeTest} disabled={!videoWatched}><CircleHelp size={15} /> Start practice test</button></> : <button className="btn btn-primary" onClick={() => enroll(activeCourse)}><Plus size={14} /> Enroll to track progress</button>}</div>{enrolled.includes(activeCourse.id) && <section className="study-notes" aria-labelledby="study-notes-title"><div className="study-notes-head"><h3 id="study-notes-title" className="study-notes-title">Your study notes</h3><button className="btn btn-light btn-small" onClick={saveCourseNote}><Check size={14} /> Save notes</button></div><label className="sr-only" htmlFor="course-notes">Notes for {activeCourse.title}</label><textarea id="course-notes" value={courseNote} maxLength={8000} onChange={(event) => setCourseNote(event.target.value)} placeholder="Capture key ideas, questions, or takeaways for this course…" /><p className="study-notes-caption">Private to your account · {courseNote.length}/8,000 characters</p></section>}</section><section className="panel"><div className="panel-head"><div><h2 className="panel-title">Course contents</h2><p className="panel-caption">{activeCourse.lessons.length} bite-sized lessons</p></div></div>{activeCourse.lessons.map((lesson, index) => <button key={`${lesson}-${index}`} className={`lesson-item ${lessonIndex === index ? "is-current" : ""}`} aria-current={lessonIndex === index ? "step" : undefined} style={{ width: "100%", textAlign: "left" }} onClick={() => selectLesson(index)}><span className={`lesson-number ${activeCompletedLessons.includes(index) ? "is-complete" : ""}`}>{activeCompletedLessons.includes(index) ? <Check size={13} /> : index + 1}</span><span className="lesson-info"><span className="lesson-name">{lesson}</span><span className="lesson-sub">Lesson {index + 1} · Practice check</span></span><Play size={14} /></button>)}<div className="lesson-list-note"><CircleHelp size={14} /> Pass the practice question to save this lesson.</div></section></div></>}
        {page === "Assignments" && <><div className="page-heading"><div><p className="eyebrow">Your coursework</p><h1>Assignments</h1><p className="page-subtitle">A focused view of your upcoming learning tasks.</p></div><span className="pill pill-amber">{tasks.filter((task) => !task.done).length} outstanding</span></div><section className="panel"><div className="panel-head"><div><h2 className="panel-title">Task list</h2><p className="panel-caption">Check off work as you complete it</p></div></div><div className="filter-row task-filters" aria-label="Filter assignments">{["All", "Open", "Overdue", "Completed"].map((status) => <button key={status} type="button" className={`filter-chip ${taskFilter === status ? "active" : ""}`} aria-pressed={taskFilter === status} onClick={() => setTaskFilter(status)}>{status}{status === "Open" ? ` · ${tasks.filter((task) => !task.done).length}` : status === "Overdue" ? ` · ${tasks.filter(taskIsOverdue).length}` : ""}</button>)}</div><div className="task-list">{filteredTasks.map((task) => <div className="task-row" key={task.id}><button className={`task-check ${task.done ? "checked" : ""}`} aria-label={`${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`} onClick={() => void saveWorkspaceAction({ action: "toggleTask", taskId: task.id }).then((saved) => saved && notify("Assignment updated."))}>{task.done && <Check size={12} />}</button><div className="task-text"><div className={task.done ? "task-done" : ""}>{task.title}</div><div className="task-meta">{task.course} · {task.dueDate ? "Due " : ""}{formatTaskDueDate(task)}</div></div><div className="task-badges">{!task.done && taskIsOverdue(task) && <span className="pill task-overdue">Overdue</span>}<span className={`pill task-priority priority-${task.priority || "normal"}`}>{task.priority || "normal"} priority</span><span className={`pill ${task.done ? "pill-green" : "pill-amber"}`}>{task.done ? "Completed" : "Open"}</span></div></div>)}{!filteredTasks.length && <div className="empty-state">{tasks.length ? `No ${taskFilter.toLowerCase()} assignments.` : "You have no assignments. Add one to organize your study plan."}</div>}</div><div style={{ padding: "0 18px 18px" }}><div className="progress-line"><span className="progress-fill" style={{ width: `${tasks.length ? completedTasks / tasks.length * 100 : 0}%` }} /></div><span className="panel-caption">{completedTasks} of {tasks.length} assignments completed</span></div></section></>}
        {page === "Attendance" && <><div className="page-heading"><div><p className="eyebrow">Learning consistency</p><h1>Attendance</h1><p className="page-subtitle">Build a steady study habit and keep track of your learning days.</p></div><span className="pill">Marked by your admin</span></div><div className="stats-grid"><StatCard icon={CalendarDays} label="Days attended" value={attendance.length} caption="Saved to MongoDB Atlas" /><StatCard icon={Flame} label="Days absent" value={absences.length} caption="Recorded by your admin" /><StatCard icon={Target} label="Weekly target" value={`${currentWeek.filter((day) => attendance.includes(day.date)).length} / 5`} caption="Aim for five study days" /><StatCard icon={Activity} label="Lessons completed" value={completedLessons} caption="Your learning activity" /></div><section className="panel"><div className="panel-head"><div><h2 className="panel-title">Attendance history</h2><p className="panel-caption">Study days you have recorded</p></div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Date</th><th>Activity</th><th>Status</th></tr></thead><tbody>{[...attendance, ...absences].sort().reverse().map((date) => <tr key={date}><td>{new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "short", day: "numeric" })}</td><td>Learning session</td><td><span className={`pill ${absences.includes(date) ? "" : "pill-green"}`}>{absences.includes(date) ? "Absent" : "Present"}</span></td></tr>)}</tbody></table></div>{!attendance.length && <div className="empty-state">No attendance records yet. Mark today&apos;s attendance when you begin your study session.</div>}</section></>}
        {page === "Focus studio" && <><div className="page-heading"><div><p className="eyebrow">Build a steady study rhythm</p><h1>Focus studio</h1><p className="page-subtitle">Use a focused timer and keep a private record of your study time.</p></div><span className="pill"><Clock3 size={13} /> Timer and session history</span></div><StudyTimer courses={myCourses} sessions={studySessions} onSave={saveStudySession} /></>}
        {page === "Settings" && <><div className="page-heading"><div><p className="eyebrow">Your workspace</p><h1>Settings</h1><p className="page-subtitle">Manage your profile and cloud-backed learning workspace.</p></div></div><section className="panel" style={{ maxWidth: 700 }}><div className="panel-head"><div><h2 className="panel-title">Profile</h2><p className="panel-caption">Your signed-in learning account</p></div></div><div className="task-list"><div className="task-row"><span className="avatar" aria-hidden="true">{userInitials}</span><div className="task-text">{displayName}<div className="task-meta">{user?.email}</div></div></div><div className="task-row"><span className="lesson-number"><ShieldCheck size={14} /></span><div className="task-text">Data storage<div className="task-meta">{workspaceError ? `Connection issue: ${workspaceError.message}` : isLoading ? "Connecting to MongoDB Atlas..." : "Course and progress data is saved in MongoDB Atlas."}</div></div></div></div></section></>}
        {page === "Settings" && <ChangePassword />}
      </div>
    </main>
    {toast && <div className="toast" role="status">{toast}</div>}
    {modal === "payment" && activeCourse && <Modal title="Course checkout" onClose={() => setModal("")}><div className="payment-pending"><span className="payment-pending-label">CHOOSE A PAYMENT METHOD</span><h3>{activeCourse.title}</h3><p className="payment-course-price">{quote ? <><s className="payment-original">{formatINR(quote.baseAmount)}</s> {formatINR(quote.total)}</> : formatINR(activeCourse.price)} <span>INR · one-time</span></p>{!upiSubmitted && (quote ? <div className="coupon-applied" role="status"><Tag size={14} /><span><strong>{quote.coupon}</strong> · {quote.couponLabel}</span><button type="button" className="text-button" onClick={removeCoupon}>Remove</button></div> : <form className="coupon-form" onSubmit={applyCouponCode}><label htmlFor="coupon-code" className="sr-only">Coupon code</label><input id="coupon-code" value={couponInput} onChange={(event) => { setCouponInput(event.target.value.toUpperCase()); setCheckoutError("") }} maxLength={20} autoComplete="off" placeholder="Coupon code (try STUDENT20)" /><button type="submit" className="btn btn-light btn-small" disabled={quoteBusy || !couponInput.trim()}>{quoteBusy ? "Checking…" : "Apply"}</button></form>)}{upiSubmitted ? <div className="upi-submitted" role="status"><CheckCircle2 size={22} /><strong>Payment reference received</strong><p>Your request is pending manual verification. Course access will be added only after the transfer is confirmed.</p></div> : <><p>Scan the QR with any UPI app and pay the exact amount shown above. Then enter the transaction reference from your payment receipt.</p><img className="upi-payment-qr" src="/upi-payment-qr.jpeg" alt="UPI payment QR for Devansh Garg" /><div className="upi-payee"><span>Pay to</span><strong>Devansh Garg</strong><span className="upi-id">8130266261@ptyes</span><button type="button" className="text-button" onClick={() => void copyUpiId()}>Copy UPI ID</button></div><div className="form-field upi-reference-field"><label htmlFor="upi-reference">UPI transaction reference</label><input id="upi-reference" value={upiReference} onChange={(event) => { setUpiReference(event.target.value); setCheckoutError("") }} maxLength={50} autoComplete="off" inputMode="numeric" placeholder="12-digit UTR, e.g. 123456789012" /><small className="form-hint">The course unlocks after the admin confirms your payment.</small></div></>}{checkoutError && <p className="checkout-error" role="alert">{checkoutError}</p>}<div className="modal-actions"><button className="btn btn-light" onClick={() => setModal("")}>Close</button>{!upiSubmitted && <button className="btn btn-primary" disabled={upiSubmitting} onClick={() => void submitUpiPayment()}><QrCode size={15} /> {upiSubmitting ? "Submitting…" : "Submit for verification"}</button>}</div></div></Modal>}
    {modal === "flashcard" && <Modal title="Create a study card" onClose={() => setModal("")}>{myCourses.length ? <form onSubmit={addFlashcard}><div className="form-field"><label htmlFor="flashcard-course">Enrolled course</label><select id="flashcard-course" name="courseId" required>{myCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></div><div className="form-field"><label htmlFor="flashcard-front">Prompt</label><textarea id="flashcard-front" name="front" maxLength={500} placeholder="What do you want to recall?" required /></div><div className="form-field"><label htmlFor="flashcard-back">Answer</label><textarea id="flashcard-back" name="back" maxLength={2000} placeholder="Write a concise answer" required /></div><small className="form-hint">Cards are private to your account. Rate each recall to schedule the next review.</small><div className="modal-actions"><button type="button" className="btn btn-light" onClick={() => setModal("")}>Cancel</button><button className="btn btn-primary" type="submit"><BrainCircuit size={15} /> Save study card</button></div></form> : <div className="empty-state">Enroll in a course before creating study cards.</div>}</Modal>}
    {modal === "quiz" && <Modal title={`Practice check · ${activeCourse?.lessons[lessonIndex] || "Lesson"}`} onClose={() => setModal("")}>{quizScore === null ? <><p className="practice-intro">Answer all three questions. Pass with at least two correct to save this lesson.</p><div className="practice-question-list">{practiceTestQuestions.map(({ questionIndex, question }, index) => <fieldset className="practice-question" key={`${questionIndex}-${index}`}><legend>{index + 1}. {question.prompt}</legend><div className="practice-options">{question.options.map((option, optionIndex) => <label key={option} className={`quiz-option ${quizAnswer[questionIndex] === optionIndex ? "selected" : ""}`}><input type="radio" name={`question-${questionIndex}`} value={optionIndex} checked={quizAnswer[questionIndex] === optionIndex} onChange={() => setQuizAnswer((answers) => ({ ...answers, [questionIndex]: optionIndex }))} /><span>{option}</span></label>)}</div></fieldset>)}</div>{practiceFeedback && <p className="practice-feedback" role="status">{practiceFeedback}</p>}<div className="modal-actions"><button className="btn btn-primary" disabled={quizSubmitting || practiceTestQuestions.some(({ questionIndex }) => !Number.isSafeInteger(quizAnswer[questionIndex]))} onClick={() => void submitPracticeAnswer()}>{quizSubmitting ? "Checking answers…" : "Submit practice test"}</button></div></> : <div className="practice-result"><span className={`stat-icon ${quizScore.passed ? "pill-green" : ""}`}><Award size={24} /></span><h3>{quizScore.passed ? "Practice passed" : "Keep practicing"}</h3><p>{practiceFeedback} Score: {quizScore.score}/{quizScore.total} · Pass mark: 2/3.</p>{quizScore.passed ? <button className="btn btn-primary" onClick={() => { setModal(""); if (lessonIndex < activeCourse.lessons.length - 1) selectLesson(lessonIndex + 1); else navTo("My learning") }}>{lessonIndex < activeCourse.lessons.length - 1 ? "Continue to next lesson" : "Return to my learning"}<ChevronRight size={14} /></button> : <button className="btn btn-primary" onClick={() => { setQuizAnswer({}); setQuizScore(null); setPracticeFeedback("") }}>Try again</button>}</div>}</Modal>}
  </div>
}

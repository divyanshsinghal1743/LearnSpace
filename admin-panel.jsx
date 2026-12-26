"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { BookOpen, CalendarCheck, ClipboardList, Download, GraduationCap, IndianRupee, LayoutDashboard, LogOut, Megaphone, Users, Wallet } from "lucide-react"
import { authClient } from "../lib/auth-client"

const fetcher = async (url) => {
  const response = await fetch(url, { cache: "no-store" })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}
const tabs = [["Dashboard", LayoutDashboard], ["Students", Users], ["Attendance", CalendarCheck], ["Payments", Wallet], ["Courses", BookOpen], ["Assignments", ClipboardList], ["Announcements", Megaphone]]
const categories = ["Development", "Data science", "Design", "Technology", "Business"]
const PENDING = "pending_manual_verification"

function download(name, rows) {
  // Prefix formula characters so that a spreadsheet never runs student input.
  const cell = (value) => `"${String(value ?? "").replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([rows.map((row) => row.map(cell).join(",")).join("\n")], { type: "text/csv" }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

function Panel({ title, action, children }) {
  return <section className="panel"><div className="panel-head"><h2 className="panel-title">{title}</h2>{action}</div>{children}</section>
}
function Table({ heads, rows, empty = "Nothing here yet." }) {
  return rows.length ? <div className="table-wrap"><table className="data-table"><thead><tr>{heads.map((head) => <th key={head}>{head}</th>)}</tr></thead><tbody>{rows}</tbody></table></div> : <p className="admin-body">{empty}</p>
}
function Field({ label, name, ...props }) {
  return <div className="form-field"><label htmlFor={name}>{label}</label><input id={name} name={name} {...props} /></div>
}

export default function AdminPanel({ name }) {
  const router = useRouter()
  const today = new Date().toLocaleDateString("en-CA")
  const [tab, setTab] = useState("Dashboard")
  const [date, setDate] = useState(today)
  const [draft, setDraft] = useState({})
  const [search, setSearch] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const { data, error, mutate } = useSWR(`/api/admin?date=${date}`, fetcher, { refreshInterval: 30000, keepPreviousData: false })

  const students = data?.students || []
  const payments = data?.payments || []
  const courses = data?.courses || []
  const found = students.filter((student) => `${student.name} ${student.email}`.toLowerCase().includes(search.toLowerCase()))
  const pending = payments.filter((item) => item.status === PENDING)
  const revenue = payments.filter((item) => item.status === "paid").reduce((sum, item) => sum + item.amount, 0)
  const status = (student) => draft[student.id] ?? student.present
  const count = (value) => students.filter((student) => status(student) === value).length
  const low = students.filter((student) => student.percent !== null && student.percent < 75)

  async function send(body, success) {
    setBusy(true)
    setMessage("")
    try {
      const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      await mutate()
      setMessage(success)
      return true
    } catch (problem) {
      setMessage(problem.message)
      return false
    } finally {
      setBusy(false)
    }
  }
  const submit = (action, success) => async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    if (await send({ action, ...Object.fromEntries(new FormData(form)) }, success)) form.reset()
  }
  const remove = (action, id) => window.confirm("Delete this item?") && send({ action, id }, "Deleted.")
  const removeButton = (action, id) => <button className="btn btn-light btn-small" disabled={busy} onClick={() => remove(action, id)}>Delete</button>

  async function saveAttendance() {
    const records = students.filter((student) => status(student) !== null).map((student) => ({ userId: student.id, present: status(student) }))
    if (await send({ action: "saveAttendance", date, records }, "Attendance saved.")) setDraft({})
  }
  async function signOut() {
    await authClient.signOut()
    router.replace("/sign-in")
    router.refresh()
  }

  const paymentRows = (list) => list.map((item) => <tr key={item.id}><td>{item.student}</td><td>{item.course}</td><td>₹{item.amount}</td><td>{item.reference}</td><td>{item.status === PENDING ? <div className="heading-actions"><button className="btn btn-primary btn-small" disabled={busy} onClick={() => window.confirm(`Did you receive ₹${item.amount} with UTR ${item.reference}?`) && send({ action: "reviewPayment", id: item.id, approve: true }, "Approved. Course unlocked.")}>Approve</button><button className="btn btn-light btn-small" disabled={busy} onClick={() => window.confirm("Reject this payment?") && send({ action: "reviewPayment", id: item.id, approve: false }, "Payment rejected.")}>Reject</button></div> : <span className="pill">{item.status === "paid" ? "Approved" : "Rejected"}</span>}</td></tr>)
  const paymentHeads = ["Student", "Course", "Amount", "UTR", "Status"]
  const stats = [["Students", students.length, Users], ["Courses added", courses.length, BookOpen], ["Pending payments", pending.length, Wallet], ["Approved revenue", `₹${revenue}`, IndianRupee]]
  const searchBox = <input className="admin-search" aria-label="Search students" placeholder="Search students…" value={search} onChange={(event) => setSearch(event.target.value)} />

  return <div className="app-shell admin-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><span className="brand-name">LearnSpace</span><span className="brand-sub">Admin console</span></span></div>
      <nav className="nav-list" aria-label="Admin navigation">{tabs.map(([label, Icon]) => <button key={label} className={`nav-item ${tab === label ? "active" : ""}`} onClick={() => { setTab(label); setMessage(""); setSearch("") }}><Icon size={17} /><span>{label}</span></button>)}</nav>
      <div className="sidebar-spacer" />
      <button className="nav-item" onClick={signOut}><LogOut size={17} /><span>Sign out</span></button>
    </aside>
    <main className="main-area"><div className="page-wrap">
      <div className="hero"><p>Admin panel</p><h1>{tab === "Dashboard" ? `Welcome back, ${name}` : tab}</h1><span>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</span></div>
      {(error || message) && <p className="announcement" role="status">{error?.message || message}</p>}
      {!data && !error && <p role="status">Loading…</p>}
      {data && <div className="section-stack" key={tab}>
        {tab === "Dashboard" && <>
          <div className="stats-grid">{stats.map(([label, value, Icon]) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={16} /></span></div><div className="stat-value">{value}</div></div>)}</div>
          <Panel title="Payments waiting for you"><Table heads={paymentHeads} rows={paymentRows(pending)} empty="All payments are reviewed." /></Panel>
          <Panel title="Attendance below 75%"><Table heads={["Student", "Attendance"]} rows={low.map((student) => <tr key={student.id}><td>{student.name}</td><td>{student.percent}%</td></tr>)} empty="No student is below 75%." /></Panel>
        </>}
        {tab === "Students" && <Panel title="All students" action={<div className="heading-actions">{searchBox}<button className="btn btn-light btn-small" onClick={() => download("students.csv", [["Name", "Email", "Courses", "Attendance %"], ...found.map((s) => [s.name, s.email, s.enrolled, s.percent])])}><Download size={14} /> CSV</button></div>}>
          <Table heads={["Name", "Email", "Courses", "Attendance", "Assignments done"]} rows={found.map((s) => <tr key={s.id}><td><strong>{s.name}</strong></td><td>{s.email}</td><td>{s.enrolled}</td><td>{s.percent === null ? "—" : <><div className="meter"><i style={{ width: `${s.percent}%` }} /></div>{s.percent}%</>}</td><td>{s.done} / {data.assignments.length}</td></tr>)} empty="No students found." />
        </Panel>}
        {tab === "Attendance" && <Panel title={`Present ${count(true)} · Absent ${count(false)} · Unmarked ${count(null)}`} action={<div className="heading-actions">{searchBox}<input type="date" className="admin-search" aria-label="Attendance date" value={date} max={today} onChange={(event) => { setDate(event.target.value); setDraft({}) }} /></div>}>
          <div className="admin-body heading-actions"><button className="btn btn-light btn-small" onClick={() => setDraft(Object.fromEntries(students.map((s) => [s.id, true])))}>Mark all present</button><button className="btn btn-light btn-small" onClick={() => download(`attendance-${date}.csv`, [["Name", "Email", "Status"], ...students.map((s) => [s.name, s.email, status(s) === null ? "Unmarked" : status(s) ? "Present" : "Absent"])])}><Download size={14} /> CSV</button></div>
          <Table heads={["Student", "Email", "Attendance"]} rows={found.map((s) => <tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td><div className="heading-actions">{[["Present", true], ["Absent", false]].map(([label, value]) => <button key={label} className={`btn btn-small ${status(s) !== value ? "btn-light" : value ? "btn-primary" : "btn-absent"}`} aria-pressed={status(s) === value} onClick={() => setDraft((old) => ({ ...old, [s.id]: value }))}>{label}</button>)}</div></td></tr>)} />
          <div className="admin-body"><button className="btn btn-primary" disabled={busy || !Object.keys(draft).length} onClick={saveAttendance}>Save attendance</button><p><strong>Absent:</strong> {students.filter((s) => status(s) === false).map((s) => s.name).join(", ") || "none"}</p></div>
        </Panel>}
        {tab === "Payments" && <Panel title="UPI payments" action={<button className="btn btn-light btn-small" onClick={() => download("payments.csv", [paymentHeads, ...payments.map((p) => [p.student, p.course, p.amount, p.reference, p.status])])}><Download size={14} /> CSV</button>}><Table heads={paymentHeads} rows={paymentRows(payments)} /></Panel>}
        {tab === "Courses" && <>
          <Panel title="Publish a course"><form className="admin-body" onSubmit={submit("createCourse", "Course published.")}>
            <Field label="Title" name="title" required /><Field label="Instructor" name="instructor" /><Field label="Lessons (comma separated)" name="lessons" required /><Field label="Price in ₹ (0 = free)" name="price" type="number" min="0" /><Field label="Description" name="description" />
            <div className="form-field"><label htmlFor="category">Category</label><select id="category" name="category">{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
            <button className="btn btn-primary" disabled={busy}>Publish course</button>
          </form></Panel>
          <Panel title="Courses you added"><Table heads={["Title", "Category", "Price", ""]} rows={courses.map((c) => <tr key={c.id}><td>{c.title}</td><td>{c.category}</td><td>₹{c.price}</td><td>{removeButton("deleteCourse", c.id)}</td></tr>)} /></Panel>
        </>}
        {tab === "Assignments" && <>
          <Panel title="Give an assignment to all students"><form className="admin-body" onSubmit={submit("assign", "Assignment sent.")}><Field label="Title" name="title" required /><Field label="Course or subject" name="course" /><Field label="Due date" name="dueDate" type="date" min={today} /><button className="btn btn-primary" disabled={busy}>Assign</button></form></Panel>
          <Panel title="Active assignments"><Table heads={["Title", "Course", "Due", ""]} rows={data.assignments.map((a) => <tr key={a.id}><td>{a.title}</td><td>{a.course}</td><td>{a.dueDate || "—"}</td><td>{removeButton("deleteAssignment", a.id)}</td></tr>)} /></Panel>
        </>}
        {tab === "Announcements" && <>
          <Panel title="Post an announcement"><form className="admin-body" onSubmit={submit("announce", "Announcement posted.")}><Field label="Title" name="title" required maxLength={120} /><Field label="Message" name="message" required maxLength={1000} /><button className="btn btn-primary" disabled={busy}>Post</button></form></Panel>
          <Panel title="Posted"><Table heads={["Title", "Message", ""]} rows={data.announcements.map((a) => <tr key={a.id}><td>{a.title}</td><td>{a.message}</td><td>{removeButton("deleteAnnouncement", a.id)}</td></tr>)} /></Panel>
        </>}
      </div>}
    </div></main>
  </div>
}

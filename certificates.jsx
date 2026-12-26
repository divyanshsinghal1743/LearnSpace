"use client"

import { useState } from "react"
import { Award, GraduationCap, Printer } from "lucide-react"

function certificateId(userId, courseId) {
  let hash = 0
  for (const char of `${userId}-${courseId}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return `LS-${String(courseId).padStart(3, "0")}-${hash.toString(36).toUpperCase().padStart(7, "0")}`
}

export default function Certificates({ courses, learnerName, userId, onExplore }) {
  const completed = courses.filter((course) => course.progress === 100)
  const inProgress = courses.filter((course) => course.progress < 100)
  const [selectedId, setSelectedId] = useState(completed[0]?.id ?? null)
  const selected = completed.find((course) => course.id === selectedId) || completed[0]

  return <>
    <div className="page-heading no-print"><div><p className="eyebrow">Your achievements</p><h1>Certificates</h1><p className="page-subtitle">Finish every lesson in a course to earn a certificate you can print or save as PDF.</p></div><span className="pill"><Award size={13} /> {completed.length} earned</span></div>
    {selected ? <div className="certificate-layout">
      <div className="certificate-list no-print" role="list" aria-label="Earned certificates">
        {completed.map((course) => <button key={course.id} role="listitem" className={`certificate-list-item ${course.id === selected.id ? "is-active" : ""}`} aria-pressed={course.id === selected.id} onClick={() => setSelectedId(course.id)}><Award size={16} /><span><strong>{course.title}</strong><small>{course.category} · {course.level}</small></span></button>)}
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print or save PDF</button>
      </div>
      <article className="certificate-sheet" aria-label={`Certificate for ${selected.title}`}>
        <div className="certificate-brand"><GraduationCap size={22} /> LearnSpace</div>
        <p className="certificate-kicker">CERTIFICATE OF COMPLETION</p>
        <p className="certificate-presented">This certifies that</p>
        <h2 className="certificate-name">{learnerName}</h2>
        <p className="certificate-presented">has successfully completed all {selected.lessons.length} lessons of</p>
        <h3 className="certificate-course">{selected.title}</h3>
        <div className="certificate-footer">
          <div><span>Instructor</span><strong>{selected.instructor}</strong></div>
          <div><span>Duration</span><strong>{selected.duration}</strong></div>
          <div><span>Certificate ID</span><strong className="certificate-id">{certificateId(userId, selected.id)}</strong></div>
        </div>
      </article>
    </div> : <section className="panel empty-state">No certificates yet. Complete every lesson in a course to earn your first one.{inProgress[0] && <p>Closest: <strong>{inProgress.sort((a, b) => b.progress - a.progress)[0].title}</strong> at {inProgress[0].progress}%.</p>}<div><button className="btn btn-primary btn-small" onClick={onExplore}>Explore courses</button></div></section>}
  </>
}

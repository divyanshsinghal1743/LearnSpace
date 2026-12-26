"use client"
import { useState } from "react"
import useSWR from "swr"

const load = async (url) => {
  const res = await fetch(url)
  const data = await res.json()
  if (!res.ok) throw new Error(data.error)
  return data
}

export default function Community({ courses }) {
  const { data, error, mutate } = useSWR("/api/community", load, { refreshInterval: 30000 })
  const [kind, setKind] = useState("question")
  const [query, setQuery] = useState("")
  const [message, setMessage] = useState("")

  async function send(payload) {
    setMessage("")
    if (payload.action === "like") mutate({ posts: data.posts.map((p) => p._id === payload.id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p) }, { revalidate: false })
    try {
      const res = await fetch("/api/community", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      const result = await res.json()
      if (!res.ok) { setMessage(result.error); return false }
      await mutate()
      return true
    } catch {
      setMessage("Could not reach the server. Try again.")
      return false
    }
  }

  async function submit(event, extra) {
    event.preventDefault()
    const form = event.currentTarget
    if (await send({ ...Object.fromEntries(new FormData(form)), ...extra })) form.reset()
  }

  const list = (data?.posts || []).filter((p) => p.kind === kind && `${p.course} ${p.text} ${p.author}`.toLowerCase().includes(query.toLowerCase()))

  return <>
    <div className="page-heading"><div><h1>Community</h1><p className="page-subtitle">Ask doubts, help classmates and review your courses.</p></div></div>
    <div className="community-bar">
      {[["question", "Discussions"], ["review", "Course reviews"]].map(([value, label]) => <button key={value} className={`btn ${kind === value ? "btn-primary" : "btn-light"}`} onClick={() => setKind(value)}>{label}</button>)}
      <input aria-label="Search posts" placeholder="Search posts" value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
    <form className="panel community-form" onSubmit={(e) => submit(e, { action: "create", kind })}>
      <select name="course" aria-label="Course" required>{courses.map((c) => <option key={c.id}>{c.title}</option>)}</select>
      {kind === "review" && <select name="rating" aria-label="Rating">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5 stars</option>)}</select>}
      <textarea name="text" aria-label="Your post" rows={3} maxLength={1000} required placeholder={kind === "review" ? "What did you think of this course?" : "What are you stuck on?"} />
      <button className="btn btn-primary" disabled={!courses.length}>{kind === "review" ? "Post review" : "Post question"}</button>
    </form>
    {(message || error) && <p role="alert">{message || error.message}</p>}
    {!data && !error && <p>Loading posts…</p>}
    {data && !list.length && <p>No posts here yet. Be the first to write one.</p>}
    {list.map((p) => <article key={p._id} className="panel community-post">
      <small>{p.author} in {p.course}</small>
      {p.rating && <div aria-label={`${p.rating} out of 5`}>{"★".repeat(p.rating)}{"☆".repeat(5 - p.rating)}</div>}
      <p>{p.text}</p>
      <div className="community-bar">
        <button className="btn btn-light btn-small" aria-pressed={p.liked} onClick={() => send({ action: "like", id: p._id })}>{p.liked ? "Liked" : "Like"} ({p.likes})</button>
        {p.canDelete && <button className="btn btn-light btn-small" onClick={() => send({ action: "delete", id: p._id })}>Delete</button>}
      </div>
      {p.replies.map((r, i) => <p key={i} className="community-reply"><b>{r.author}:</b> {r.text}</p>)}
      <form className="community-bar" onSubmit={(e) => submit(e, { action: "reply", id: p._id })}>
        <input name="text" aria-label="Reply" placeholder="Write a reply" maxLength={1000} required />
        <button className="btn btn-light btn-small">Reply</button>
      </form>
    </article>)}
  </>
}

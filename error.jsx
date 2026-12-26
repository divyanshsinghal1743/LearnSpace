"use client"
export default function Error({ reset }) {
  return <div style={{ padding: 32 }} role="alert">
    <h1>This page could not load</h1>
    <p>Check your internet connection and the database, then try again.</p>
    <button className="btn btn-primary" onClick={reset}>Try again</button>
  </div>
}

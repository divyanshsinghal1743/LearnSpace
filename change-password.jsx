"use client"
import { useState } from "react"
import { authClient } from "../lib/auth-client"

export default function ChangePassword() {
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const { currentPassword, newPassword, confirm } = Object.fromEntries(new FormData(form))
    if (newPassword !== confirm) return setMessage("The new passwords do not match.")
    setBusy(true)
    setMessage("")
    try {
      const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true })
      if (error) return setMessage(error.message || "Could not change the password.")
      form.reset()
      setMessage("Password changed.")
    } catch {
      setMessage("Could not reach the server. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return <form className="panel community-form" style={{ maxWidth: 700, marginTop: 16 }} onSubmit={submit}>
    <h2 className="panel-title">Change password</h2>
    <input type="password" name="currentPassword" aria-label="Current password" placeholder="Current password" autoComplete="current-password" required />
    <input type="password" name="newPassword" aria-label="New password" placeholder="New password (10 or more characters)" autoComplete="new-password" minLength={10} maxLength={128} required />
    <input type="password" name="confirm" aria-label="Confirm new password" placeholder="Confirm new password" autoComplete="new-password" required />
    <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Change password"}</button>
    {message && <p role="status">{message}</p>}
  </form>
}

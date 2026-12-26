"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, Sparkles, UserRound } from "lucide-react"
import { authClient } from "../lib/auth-client"

export default function AuthScreen({ mode }) {
  const isSignUp = mode === "sign-up"
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")
    setPending(true)
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email") || "").trim()
    const password = String(form.get("password") || "")

    try {
      if (isSignUp) {
        const name = String(form.get("name") || "").trim()
        const confirmation = String(form.get("confirm-password") || "")
        if (password !== confirmation) {
          setError("Those passwords do not match. Please try again.")
          return
        }
        const result = await authClient.signUp.email({ name, email, password })
        if (result.error) throw new Error("Could not create your account with those details.")
      } else {
        const result = await authClient.signIn.email({ email, password })
        if (result.error) throw new Error("We could not sign you in. Check your details and try again.")
      }
      router.replace("/")
      router.refresh()
    } catch (submitError) {
      setError(submitError.message || "Something went wrong. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <Link className="auth-brand" href="/sign-in" aria-label="LearnSpace sign in">
          <span className="auth-brand-mark"><GraduationCap size={18} /></span>
          <span><strong>LearnSpace</strong><small>Learning studio</small></span>
        </Link>

        <div className="auth-intro">
          <p className="auth-kicker"><Sparkles size={13} /> {isSignUp ? "Start your journey" : "Your learning space"}</p>
          <h1 id="auth-title">{isSignUp ? <>Create your<br /><em>space.</em></> : <>Welcome back,<br /><em>learner.</em></>}</h1>
          <p>{isSignUp ? "Set up your account and make progress your own." : "Sign in to continue building your learning practice."}</p>
        </div>

        {isSignUp && <p className="auth-start-note">Use an email you can access and create a password of at least 10 characters. Sign in later with those same details.</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && <div className="auth-field"><label htmlFor="auth-name">Full name</label><span className="auth-input-wrap"><UserRound size={16} aria-hidden="true" /><input id="auth-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={100} placeholder="Your name" required /></span></div>}
          <div className="auth-field"><label htmlFor="auth-email">Email address</label><span className="auth-input-wrap"><Mail size={16} aria-hidden="true" /><input id="auth-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required /></span></div>
          <div className="auth-field"><label htmlFor="auth-password">{isSignUp ? "Create a password" : "Password"}</label><span className="auth-input-wrap"><LockKeyhole size={16} aria-hidden="true" /><input id="auth-password" name="password" type={showPassword ? "text" : "password"} autoComplete={isSignUp ? "new-password" : "current-password"} minLength={10} maxLength={128} placeholder={isSignUp ? "At least 10 characters" : "Enter your password"} required /><button className="auth-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></div>
          {isSignUp && <div className="auth-field"><label htmlFor="auth-confirm-password">Confirm password</label><span className="auth-input-wrap"><LockKeyhole size={16} aria-hidden="true" /><input id="auth-confirm-password" name="confirm-password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={10} maxLength={128} placeholder="Enter your password again" required /></span></div>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={pending}>{pending ? (isSignUp ? "Creating your account…" : "Signing in…") : (isSignUp ? "Create account" : "Sign in")}<ArrowRight size={16} /></button>
        </form>

        <p className="auth-note"><LockKeyhole size={13} /> Your learning data stays with your account.</p>
        <p className="auth-switch">{isSignUp ? "Already have an account?" : "New to LearnSpace?"} <Link href={isSignUp ? "/sign-in" : "/sign-up"}>{isSignUp ? "Sign in" : "Create an account"}</Link></p>
      </section>
      <aside className="auth-side-note" aria-label="LearnSpace learning philosophy"><span className="auth-quote-mark" aria-hidden="true">“</span><p>Small steps, taken consistently, become remarkable progress.</p><span>LearnSpace learning philosophy</span></aside>
      <footer className="auth-footer"><span>© 2026 LearnSpace</span><span>Private learning workspace</span></footer>
    </main>
  )
}

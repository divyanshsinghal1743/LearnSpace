"use client"

import { useMemo, useState } from "react"
import { BrainCircuit, Check, Clock3, Eye, RotateCcw, Sparkles } from "lucide-react"

function getDueCards(cards) {
  const now = Date.now()
  return cards
    .filter((card) => !Number.isNaN(Date.parse(card.dueAt)) && Date.parse(card.dueAt) <= now)
    .sort((first, second) => Date.parse(first.dueAt) - Date.parse(second.dueAt))
}

export default function SmartReview({ cards, courses, onAddCard, onRateCard }) {
  const [revealed, setRevealed] = useState(false)
  const [busyCardId, setBusyCardId] = useState("")
  const dueCards = useMemo(() => getDueCards(cards), [cards])
  const activeCard = dueCards[0]
  const courseById = new Map(courses.map((course) => [course.id, course]))
  const reviewedToday = cards.filter((card) => {
    if (!card.lastReviewedAt) return false
    return new Date(card.lastReviewedAt).toDateString() === new Date().toDateString()
  }).length
  const nextReview = cards
    .filter((card) => Date.parse(card.dueAt) > Date.now())
    .sort((first, second) => Date.parse(first.dueAt) - Date.parse(second.dueAt))[0]

  async function rateCard(rating) {
    if (!activeCard || busyCardId) return
    setBusyCardId(activeCard.id)
    const saved = await onRateCard(activeCard.id, rating)
    setBusyCardId("")
    if (saved) setRevealed(false)
  }

  return <div className="section-stack smart-review">
    <div className="page-heading">
      <div><p className="eyebrow">Remember what you learn</p><h1>Smart review</h1><p className="page-subtitle">A spaced-repetition queue brings each study card back just before it fades from memory.</p></div>
      <button className="btn btn-primary" onClick={onAddCard}><BrainCircuit size={16} /> Create a study card</button>
    </div>
    <div className="review-stats">
      <section className="review-stat"><span className="review-stat-icon"><RotateCcw size={17} /></span><span className="review-stat-label">Ready to review</span><strong>{dueCards.length}</strong><small>Cards due now</small></section>
      <section className="review-stat"><span className="review-stat-icon"><Check size={17} /></span><span className="review-stat-label">Reviewed today</span><strong>{reviewedToday}</strong><small>Cards recalled today</small></section>
      <section className="review-stat"><span className="review-stat-icon"><Clock3 size={17} /></span><span className="review-stat-label">Total in your library</span><strong>{cards.length}</strong><small>{nextReview ? `Next card ${new Date(nextReview.dueAt).toLocaleDateString()}` : "Build your first deck"}</small></section>
    </div>
    {activeCard ? <section className="review-card-panel" aria-label="Spaced repetition flashcard">
      <div className="review-card-top"><div><span className="eyebrow">{courseById.get(activeCard.courseId)?.title || "Your course"}</span><p className="review-card-count">{dueCards.length} {dueCards.length === 1 ? "card" : "cards"} due in this session</p></div><span className="pill"><Sparkles size={12} /> Recall practice</span></div>
      <div className={`review-flashcard ${revealed ? "is-revealed" : ""}`}>
        <span className="review-face-label">{revealed ? "RECALL" : "PROMPT"}</span>
        <p>{revealed ? activeCard.back : activeCard.front}</p>
        {!revealed && <button className="btn btn-light btn-small" onClick={() => setRevealed(true)}><Eye size={14} /> Reveal answer</button>}
      </div>
      {revealed ? <div className="review-rating-area"><p>How well did you recall it?</p><div className="review-rating-buttons">
        <button className="review-rating review-again" disabled={Boolean(busyCardId)} onClick={() => void rateCard("again")}><strong>Again</strong><span>Review in 10 min</span></button>
        <button className="review-rating" disabled={Boolean(busyCardId)} onClick={() => void rateCard("hard")}><strong>Hard</strong><span>Shorter interval</span></button>
        <button className="review-rating" disabled={Boolean(busyCardId)} onClick={() => void rateCard("good")}><strong>Good</strong><span>Normal interval</span></button>
        <button className="review-rating review-easy" disabled={Boolean(busyCardId)} onClick={() => void rateCard("easy")}><strong>Easy</strong><span>Longer interval</span></button>
      </div></div> : <p className="review-hint">Try to answer from memory before revealing the back of the card.</p>}
      {busyCardId && <p className="review-hint" role="status">Saving your review…</p>}
    </section> : <section className="review-empty">
      <span className="review-empty-mark"><Check size={23} /></span>
      <p className="eyebrow">Queue complete</p><h2>{cards.length ? "You’re all caught up." : "Build your first review deck."}</h2>
      <p>{cards.length ? "Your next cards will appear here when their review interval is due. Keep learning and let the schedule do the remembering." : "Write a prompt and answer from one of your enrolled courses. Your cards stay private to your account and return on a growing review schedule."}</p>
      <button className="btn btn-primary" onClick={onAddCard}><BrainCircuit size={15} /> Add a study card</button>
    </section>}
  </div>
}

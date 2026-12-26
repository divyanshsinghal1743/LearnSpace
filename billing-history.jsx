"use client"

import useSWR from "swr"
import { CreditCard, QrCode, Receipt } from "lucide-react"

const fetcher = async (url) => {
  const response = await fetch(url, { cache: "no-store" })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || "Could not load purchases.")
  return result
}

const statusLabels = {
  paid: "Paid",
  order_created: "Awaiting payment",
  pending_manual_verification: "Pending verification",
  failed: "Rejected",
}

function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(amount) || 0)
}

export default function BillingHistory() {
  const { data, error, isLoading } = useSWR("/api/purchases", fetcher, { revalidateOnFocus: false })
  const purchases = data || []
  const paid = purchases.filter((item) => item.status === "paid")
  const totalSpent = paid.reduce((sum, item) => sum + item.amount, 0)
  const totalSaved = paid.reduce((sum, item) => sum + item.discount, 0)

  return <>
    <div className="page-heading"><div><p className="eyebrow">Payments & receipts</p><h1>Billing</h1><p className="page-subtitle">Every course purchase made by UPI, with its current status.</p></div><span className="pill"><Receipt size={13} /> {purchases.length} records</span></div>
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-top"><span>Total spent</span><span className="stat-icon"><CreditCard size={16} /></span></div><div className="stat-value">{formatINR(totalSpent)}</div><div className="stat-foot">Across confirmed purchases</div></div>
      <div className="stat-card"><div className="stat-top"><span>Courses bought</span><span className="stat-icon"><Receipt size={16} /></span></div><div className="stat-value">{paid.length}</div><div className="stat-foot">Unlocked in your library</div></div>
      <div className="stat-card"><div className="stat-top"><span>Coupon savings</span><span className="stat-icon"><Receipt size={16} /></span></div><div className="stat-value">{formatINR(totalSaved)}</div><div className="stat-foot">Discounts applied at checkout</div></div>
      <div className="stat-card"><div className="stat-top"><span>Pending</span><span className="stat-icon"><QrCode size={16} /></span></div><div className="stat-value">{purchases.filter((item) => item.status === "pending_manual_verification").length}</div><div className="stat-foot">UPI references under review</div></div>
    </div>
    <section className="panel">
      <div className="panel-head"><div><h2 className="panel-title">Purchase history</h2><p className="panel-caption">Most recent first</p></div></div>
      {error ? <div className="empty-state">{error.message}</div> : isLoading ? <div className="empty-state">Loading your purchases…</div> : purchases.length === 0 ? <div className="empty-state">No purchases yet. Premium courses you buy will appear here.</div> :
        <div className="billing-table-wrap"><table className="billing-table">
          <thead><tr><th scope="col">Course</th><th scope="col">Date</th><th scope="col">Method</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col">Reference</th></tr></thead>
          <tbody>{purchases.map((item) => <tr key={item.id}>
            <td>{item.courseTitle || `Course #${item.courseId}`}{item.coupon && <span className="billing-coupon">{item.coupon}</span>}</td>
            <td>{new Date(item.paidAt || item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
            <td>{item.method === "razorpay" ? "Razorpay" : item.method === "upi" ? "UPI QR" : item.method}</td>
            <td>{formatINR(item.amount)}</td>
            <td><span className={`pill ${item.status === "paid" ? "pill-green" : "pill-amber"}`}>{statusLabels[item.status] || item.status}</span></td>
            <td className="billing-ref">{item.paymentId || "—"}</td>
          </tr>)}</tbody>
        </table></div>}
    </section>
  </>
}

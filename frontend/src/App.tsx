import { useEffect, useState } from "react"
import {
  deletePayment,
  getForecast,
  getSummary,
  listPayments,
  updatePayment,
  type ForecastMonth,
  type Payment,
  type Summary,
} from "./api"
import { ForecastChart } from "./ForecastChart"
import { formatRand } from "./money"
import { PaymentForm } from "./PaymentForm"
import { Modal } from "./Modal"


export default function App() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [forecast, setForecast] = useState<ForecastMonth[]>([])
  const [formTarget, setFormTarget] = useState<Payment | "new" | null>(null)

  function showError(reason: Error) {
    setError(reason.message)
  }

  function refreshSummary() {
    getSummary()
      .then(setSummary)
      .catch(showError)
    getForecast()
      .then(setForecast)
      .catch(showError)
  }

  function upsertPayment(saved: Payment) {
    setPayments((current) =>
      current.some((payment) => payment.id === saved.id)
        ? current.map((payment) => (payment.id === saved.id ? saved : payment))
        : [...current, saved],
    )
    refreshSummary()
  }

  function handleSaved(saved: Payment) {
      upsertPayment(saved)
      setFormTarget(null)
  }

  function changeStatus(payment: Payment, status: Payment["status"]) {
    updatePayment(payment.id, { status }).then(upsertPayment).catch(showError)
  }

  function removePayment(payment: Payment) {
    if (!window.confirm(`Delete ${payment.name}? This cannot be undone.`)) {
      return
    }
    deletePayment(payment.id)
      .then(() => {
        setPayments((current) => current.filter((existing) => existing.id !== payment.id))
        refreshSummary()
      })
      .catch(showError)
  }


  useEffect(() => {
    listPayments()
      .then(setPayments)
      .catch(showError)
    refreshSummary()
  }, [])

  return (
    
    <main>
      <header className="page-header">
        <h1>Payment Tracker </h1>
        
      </header>

      {error && (
        <p role="alert" className="error-banner">
          {error}
        </p>
      )}

      {summary && (
        <section className="stats" aria-label="Totals">
          <div className="card">
            <p className="stat-label">Monthly total</p>
            <p className="stat-value">{formatRand(summary.monthly_total_cents)}</p>
          </div>
          <div className="card">
            <p className="stat-label">Annual total</p>
            <p className="stat-value">{formatRand(summary.annual_total_cents)}</p>
          </div>
          <div className="card">
            <p className="stat-label">Active payments</p>
            <p className="stat-value">{summary.active_count}</p>
          </div>
        </section>
      )}

      <div className="card">
        <ForecastChart months={forecast} />
      </div>

      <section className="card">
        <div className="card-header">
          <h2>Payments</h2>
          <button className="button-primary" onClick={() => setFormTarget("new")}>
            Add payment
          </button>
        </div>
        {payments.length === 0 ? (
          <p>No payments yet. Add one to see your totals and forecast.</p>
        ) : (
          <ul className="payment-list">
            {payments.map((payment) => (
              <li key={payment.id} className="payment-row">
                <div>
                  <p className="payment-name">
                    {payment.name}
                    {payment.status !== "active" && <span className="status">{payment.status}</span>}
                  </p>
                  <p className="payment-meta">
                    {formatRand(payment.amount_cents)} - {payment.frequency} - {payment.category}
                  </p>
                </div>
                <div className="payment-actions">
                  <button aria-label={`Edit ${payment.name}`} onClick={() => setFormTarget(payment)}>
                    Edit
                  </button>
                  {payment.status === "active" ? (
                    <button
                      aria-label={`Pause ${payment.name}`}
                      onClick={() => changeStatus(payment, "paused")}
                    >
                      Pause
                    </button>
                  ) : (
                    <button
                      aria-label={`Resume ${payment.name}`}
                      onClick={() => changeStatus(payment, "active")}
                    >
                      {payment.status === "paused" ? "Resume" : "Reactivate"}
                    </button>
                  )}
                  {payment.status !== "cancelled" && (
                    <button
                      aria-label={`Cancel ${payment.name}`}
                      onClick={() => changeStatus(payment, "cancelled")}
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    className="button-danger"
                    aria-label={`Delete ${payment.name}`}
                    onClick={() => removePayment(payment)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {formTarget && (
        <Modal
          title={formTarget === "new" ? "Add payment" : `Edit ${formTarget.name}`}
          onClose={() => setFormTarget(null)}
        >
          <PaymentForm
            payment={formTarget === "new" ? undefined : formTarget}
            onSaved={handleSaved}
            onCancel={() => setFormTarget(null)}
          />
        </Modal>
      )}

      <footer className="page-footer">
        <p>
          This is a demo app, all data is for testing purposes only. Do not enter any real payment information.
        </p>
      </footer>
    </main>
  )
}

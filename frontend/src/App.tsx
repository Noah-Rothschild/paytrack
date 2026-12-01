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
      <h1>PayTrack</h1>
      {summary && (
        <section>
          <p>Monthly total: {formatRand(summary.monthly_total_cents)}</p>
          <p>Annual total: {formatRand(summary.annual_total_cents)}</p>
          <p>Active payments: {summary.active_count}</p>
        </section>
      )}
      {error && <p role="alert">{error}</p>}
      <ForecastChart months={forecast} />
      <button onClick={() => setFormTarget("new")}>Add payment</button>
      <section>
        <h2>Payments</h2>
        <ul>
          {payments.map((payment) => (
            <li key={payment.id}>
              {payment.name}: {formatRand(payment.amount_cents)} ({payment.status})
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
                aria-label={`Edit ${payment.name}`} 
                onClick={() => setFormTarget(payment)}
              >
                Edit
              </button>
              <button
                aria-label={`Delete ${payment.name}`}
                onClick={() => removePayment(payment)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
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
    </main>
  )
}

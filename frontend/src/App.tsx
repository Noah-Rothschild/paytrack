import { useEffect, useState } from "react"
import {
  getForecast,
  getSummary,
  listPayments,
  type ForecastMonth,
  type Payment,
  type Summary,
} from "./api"
import { formatRand } from "./money"
import { PaymentForm } from "./PaymentForm"
import { ForecastChart } from "./ForecastChart"


export default function App() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [forecast, setForecast] = useState<ForecastMonth[]>([])

  
  function refreshSummary() {
    getSummary()
      .then(setSummary)
      .catch((reason: Error) => setError(reason.message))
    getForecast()
      .then(setForecast)
      .catch((reason: Error) => setError(reason.message))
  }

  useEffect(() => {
    refreshSummary()
  }, [])
  

  function handleCreated(payment: Payment) {
    setPayments((current) => [...current, payment])
    refreshSummary()
  }


  useEffect(() => {
    listPayments()
      .then(setPayments)
      .catch((reason: Error) => setError(reason.message))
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
      <PaymentForm onCreated={handleCreated} />
      <ul>
        {payments.map((payment) => (
          <li key={payment.id}>
            {payment.name}: {formatRand(payment.amount_cents)}
          </li>
        ))}
      </ul>
    </main>
  )
}

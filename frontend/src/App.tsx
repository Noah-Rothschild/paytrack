import { useEffect, useState } from "react"
import { listPayments, type Payment } from "./api"
import { formatRand } from "./money"
import { PaymentForm } from "./PaymentForm"


export default function App() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listPayments()
      .then(setPayments)
      .catch((reason: Error) => setError(reason.message))
  }, [])

  return (
    
    <main>
      <h1>PayTrack</h1>
      {error && <p role="alert">{error}</p>}
      <PaymentForm onCreated={(payment) => setPayments((current) => [...current, payment])} />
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

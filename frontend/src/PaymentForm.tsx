import { useState, type FormEvent } from "react"
import {
  createPayment,
  updatePayment,
  ValidationError,
  type FieldErrors,
  type Payment,
} from "./api"

const FREQUENCIES = ["weekly", "biweekly", "monthly", "quarterly", "biannual", "annual"]

type FormState = {
  name: string
  amount: string
  frequency: string
  anchor_date: string
  end_date: string
  category: string
  type: string
}

const EMPTY_FORM: FormState = {
  name: "",
  amount: "",
  frequency: "monthly",
  anchor_date: "",
  end_date: "",
  category: "",
  type: "debit_order",
}

type Props = {
  payment?: Payment
  onSaved: (payment: Payment) => void
  onCancel: () => void
}

function toCents(amount: string): number {
  return Math.round(Number(amount.replace(",", ".")) * 100)
}

function toFormState(payment: Payment): FormState {
  return {
    name: payment.name,
    amount: (payment.amount_cents / 100).toFixed(2),
    frequency: payment.frequency,
    anchor_date: payment.anchor_date,
    end_date: payment.end_date ?? "",
    category: payment.category,
    type: payment.type,
  }
}

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages) {
    return null
  }
  return <p role="alert">{messages.join(" ")}</p>
}

export function PaymentForm({ payment, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<FormState>(payment ? toFormState(payment) : EMPTY_FORM)
  const [errors, setErrors] = useState<FieldErrors>({})

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const details = {
      name: form.name,
      amount_cents: toCents(form.amount),
      frequency: form.frequency as Payment["frequency"],
      anchor_date: form.anchor_date,
      end_date: form.end_date || null,
      category: form.category,
      type: form.type as Payment["type"],
      notes: payment?.notes ?? "",
    }
    try {
      const saved = payment
        ? await updatePayment(payment.id, details)
        : await createPayment(details)
      onSaved(saved)
    } catch (error) {
      if (error instanceof ValidationError) {
        setErrors(error.fieldErrors)
      } else {
        setErrors({ form: [(error as Error).message] })
      }
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{payment ? "Edit payment" : "Add payment"}</h2>
      <FieldError messages={errors.form} />

      <label>
        Name
        <input value={form.name} onChange={(event) => update("name", event.target.value)} />
      </label>
      <FieldError messages={errors.name} />

      <label>
        Amount (R)
        <input
          inputMode="decimal"
          value={form.amount}
          onChange={(event) => update("amount", event.target.value)}
        />
      </label>
      <FieldError messages={errors.amount_cents} />

      <label>
        Frequency
        <select value={form.frequency} onChange={(event) => update("frequency", event.target.value)}>
          {FREQUENCIES.map((frequency) => (
            <option key={frequency} value={frequency}>{frequency}</option>
          ))}
        </select>
      </label>
      <FieldError messages={errors.frequency} />

      <label>
        First payment date
        <input
          type="date"
          value={form.anchor_date}
          onChange={(event) => update("anchor_date", event.target.value)}
        />
      </label>
      <FieldError messages={errors.anchor_date} />

      <label>
        End date (optional)
        <input
          type="date"
          value={form.end_date}
          onChange={(event) => update("end_date", event.target.value)}
        />
      </label>
      <FieldError messages={errors.end_date} />

      <label>
        Category
        <input value={form.category} onChange={(event) => update("category", event.target.value)} />
      </label>
      <FieldError messages={errors.category} />

      <label>
        Type
        <select value={form.type} onChange={(event) => update("type", event.target.value)}>
          <option value="debit_order">Debit order</option>
          <option value="subscription">Subscription</option>
        </select>
      </label>
      <FieldError messages={errors.type} />

      <button type="submit">Save</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  )
}
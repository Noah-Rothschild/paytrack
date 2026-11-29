import { useState, type FormEvent } from "react";
import { createPayment, ValidationError, type FieldErrors, type Payment } from "./api";

const FREQUENCIES = ["weekly", "biweekly", "monthly", "quarterly", "biannual", "annual"]

const EMPTY_FORM = {
name: "",
  amount: "",
  frequency: "monthly",
  anchor_date: "",
  category: "",
  type: "debit_order",
};

type Props = {
    onCreated: (payment: Payment) => void;
}

function toCents(amount: string): number {
    return Math.round(Number(amount.replace(",", ".")) * 100)
}

function FieldError({ messages }: { messages?: string[] }) {
    if (!messages) {
        return null;
    }
    return <p role="alert">{messages.join(" ")}</p>
}

export function PaymentForm({ onCreated }: Props) {
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState<FieldErrors>({});

    function update(field: keyof typeof EMPTY_FORM, value: string) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault()
        try {
            const payment = await createPayment({
                name: form.name,
                amount_cents: toCents(form.amount),
                frequency: form.frequency as Payment["frequency"],
                anchor_date: form.anchor_date,
                end_date: null,
                category: form.category,
                type: form.type as Payment["type"],
                notes: "",
            })

            setForm(EMPTY_FORM);
            setErrors({});
            onCreated(payment);
        } catch (error) {
            if (error instanceof ValidationError) {
                setErrors(error.fieldErrors);
            } else {
                setErrors({ form: [(error as Error).message]})
            }
        }
    }


    return (
    <form onSubmit={handleSubmit}>
      <h2>Add payment</h2>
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
    </form>
  )
}
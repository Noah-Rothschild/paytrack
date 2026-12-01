export type Payment = {
    id: number
    name: string
    amount_cents: number
    frequency: "weekly" | "biweekly" | "monthly" | "quarterly" | "biannual" | "annual"
    anchor_date: string
    end_date: string | null
    category: string
    type: "subscription" | "debit_order"
    status: "active" | "paused" | "cancelled"
    notes: string
}

export type Summary = {
    monthly_total_cents: number
    annual_total_cents: number
    active_count: number
}

export async function listPayments(): Promise<Payment[]> {
    const response = await fetch("/api/payments/")
    if (!response.ok) {
        throw new Error(`Failed to fetch payments: ${response.status}`)
    }
    return response.json()
}

export type NewPayment = Omit<Payment, "id" | "status">

export type FieldErrors = Record<string, string[]>

export class ValidationError extends Error {
  fieldErrors: FieldErrors

  constructor(fieldErrors: FieldErrors) {
    super("The payment is not valid")
    this.fieldErrors = fieldErrors
  }
}

export async function createPayment(payment: NewPayment): Promise<Payment> {
  const response = await fetch("/api/payments/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payment),
  })
  if (response.status === 400) {
    throw new ValidationError(await response.json())
  }
  if (!response.ok) {
    throw new Error(`Could not save payment (${response.status})`)
  }
  return response.json()
}

export async function getSummary(): Promise<Summary> {
  const response = await fetch("/api/summary/")
  if (!response.ok) {
    throw new Error(`Failed to fetch summary: ${response.status}`)
  }
  return response.json()
}
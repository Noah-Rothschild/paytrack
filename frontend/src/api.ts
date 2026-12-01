const API_URL = import.meta.env.VITE_API_URL ?? ""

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

export type NewPayment = Omit<Payment, "id" | "status">

export type Summary = {
  monthly_total_cents: number
  annual_total_cents: number
  active_count: number
}

export type Charge = {
  payment_id: number
  name: string
  date: string
  amount_cents: number
}

export type ForecastMonth = {
  month: string
  total_cents: number
  charges: Charge[]
}

export type FieldErrors = Record<string, string[]>

export class ValidationError extends Error {
  fieldErrors: FieldErrors

  constructor(fieldErrors: FieldErrors) {
    super("The payment is not valid")
    this.fieldErrors = fieldErrors
  }
}

export async function listPayments(): Promise<Payment[]> {
  const response = await fetch(`${API_URL}/api/payments/`)
  if (!response.ok) {
    throw new Error(`Failed to fetch payments: ${response.status}`)
  }
  return response.json()
}

export async function createPayment(payment: NewPayment): Promise<Payment> {
  const response = await fetch(`${API_URL}/api/payments/`, {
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

export async function updatePayment(id: number, changes: Partial<Payment>): Promise<Payment> {
  const response = await fetch(`${API_URL}/api/payments/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  })
  if (response.status === 400) {
    throw new ValidationError(await response.json())
  }
  if (!response.ok) {
    throw new Error(`Could not update payment (${response.status})`)
  }
  return response.json()
}

export async function deletePayment(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/api/payments/${id}/`, { method: "DELETE" })
  if (!response.ok) {
    throw new Error(`Could not delete payment (${response.status})`)
  }
}

export async function getSummary(): Promise<Summary> {
  const response = await fetch(`${API_URL}/api/summary/`)
  if (!response.ok) {
    throw new Error(`Failed to fetch summary: ${response.status}`)
  }
  return response.json()
}

export async function getForecast(): Promise<ForecastMonth[]> {
  const response = await fetch(`${API_URL}/api/forecast/`)
  if (!response.ok) {
    throw new Error(`Failed to fetch forecast: ${response.status}`)
  }
  const body: { months: ForecastMonth[] } = await response.json()
  return body.months
}



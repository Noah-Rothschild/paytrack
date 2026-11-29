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

export async function listPayments(): Promise<Payment[]> {
    const response = await fetch("/api/payments/")
    if (!response.ok) {
        throw new Error(`Failed to fetch payments: ${response.status}`)
    }
    return response.json()
}
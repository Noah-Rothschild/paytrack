import { useState } from "react"
import type { ForecastMonth } from "./api"
import { formatRand } from "./money"
import "./ForecastChart.css"

const shortMonth = new Intl.DateTimeFormat("en-ZA", { month: "short" })
const longMonth = new Intl.DateTimeFormat("en-ZA", { month: "long", year: "numeric" })

function firstDayOf(month: string): Date {
  return new Date(`${month}-01T00:00:00`)
}

export function ForecastChart({ months }: { months: ForecastMonth[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const highest = Math.max(1, ...months.map((month) => month.total_cents))
  const selected = months[selectedIndex]

  return (
    <section>
      <h2>Payments over the next 12 months</h2>
      <div className="bars">
        {months.map((month, index) => {
          const label = `${longMonth.format(firstDayOf(month.month))}: ${formatRand(month.total_cents)}`
          return (
            <button
              key={month.month}
              className="bar-slot"
              aria-pressed={index === selectedIndex}
              aria-label={label}
              title={label}
              onClick={() => setSelectedIndex(index)}
            >
              <span className="bar-track">
                <span className="bar" style={{ height: `${(month.total_cents / highest) * 100}%` }} />
              </span>
              <span className="bar-label">{shortMonth.format(firstDayOf(month.month))}</span>
            </button>
          )
        })}
      </div>

      {selected && (
        <div>
          <h3>
            {longMonth.format(firstDayOf(selected.month))}: {formatRand(selected.total_cents)}
          </h3>
          {selected.charges.length === 0 ? (
            <p>No payments this month.</p>
          ) : (
            <ul>
              {selected.charges.map((charge) => (
                <li key={`${charge.payment_id}-${charge.date}`}>
                  {charge.date} {charge.name}: {formatRand(charge.amount_cents)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
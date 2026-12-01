import { useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { ForecastMonth } from "./api"
import { formatRand } from "./money"
import "./ForecastChart.css"

const shortMonth = new Intl.DateTimeFormat("en-ZA", { month: "short" })
const longMonth = new Intl.DateTimeFormat("en-ZA", { month: "long", year: "numeric" })
const axisRand = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  maximumFractionDigits: 0,
})
const axisTick = { fill: "var(--text-muted)", fontSize: 12 }

function firstDayOf(month: string): Date {
  return new Date(`${month}-01T00:00:00`)
}

export function ForecastChart({ months }: { months: ForecastMonth[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const selected = months[selectedIndex]
  const data = months.map((month) => ({
    ...month,
    label: shortMonth.format(firstDayOf(month.month)),
  }))

  return (
    <section>
      <h2>Payments over the next 12 months</h2>

      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} />
          <YAxis
            width={80}
            tickLine={false}
            axisLine={false}
            tick={axisTick}
            tickFormatter={(cents: number) => axisRand.format(cents / 100)}
          />
          <Tooltip
            cursor={{ fill: "var(--border)", opacity: 0.5 }}
            formatter={(value) => [formatRand(Number(value)), "Total"]}
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 6,
            }}
            labelStyle={{ color: "var(--text)" }}
            itemStyle={{ color: "var(--text)" }}
          />
          <Bar
            dataKey="total_cents"
            radius={[4, 4, 0, 0]}
            onClick={(_, index) => setSelectedIndex(index)}
          >
            {data.map((month, index) => (
              <Cell
                key={month.month}
                cursor="pointer"
                fill={index === selectedIndex ? "var(--text)" : "var(--bar)"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <label className="month-picker">
        Show payments for
        <select
          value={selectedIndex}
          onChange={(event) => setSelectedIndex(Number(event.target.value))}
        >
          {months.map((month, index) => (
            <option key={month.month} value={index}>
              {`${longMonth.format(firstDayOf(month.month))}: ${formatRand(month.total_cents)}`}
            </option>
          ))}
        </select>
      </label>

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
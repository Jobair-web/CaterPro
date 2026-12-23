"use client";
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { EmptyState } from "./ui";

const COLORS = ["#0f2e22", "#b9975b", "#3f7a5e", "#d3b67f", "#7a9b8a", "#97793f", "#c4cdbf"];
const tooltipStyle = { borderRadius: 12, border: "1px solid rgba(15,46,34,.15)", background: "#fff", fontSize: 13 };

export function RevenueBarChart({ data }: { data: { month: string; revenue: number }[] }) {
  if (!data.length) return <EmptyState title="No revenue data yet" description="Completed and paid bookings will appear here." />;
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,46,34,.1)" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false}
            tickFormatter={(v: number) => `৳${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`৳${Number(v).toLocaleString("en-IN")}`, "Revenue"]} />
          <Bar dataKey="revenue" fill="#0f2e22" radius={[8, 8, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export function BookingsLineChart({ data }: { data: { month: string; bookings: number }[] }) {
  if (!data.length) return <EmptyState title="No booking data yet" description="Your booking activity will be charted here." />;
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,46,34,.1)" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line type="monotone" dataKey="bookings" stroke="#b9975b" strokeWidth={2.5}
            dot={{ fill: "#0f2e22", r: 4 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
export function StatusPieChart({ data }: { data: { status: string; count: number }[] }) {
  const filtered = data.filter((d) => d.count > 0);
  if (!filtered.length) return <EmptyState title="No status data yet" description="Booking statuses will be summarised here." />;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-56 w-full max-w-56">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={filtered} dataKey="count" nameKey="status" innerRadius={52} outerRadius={82} paddingAngle={2}>
              {filtered.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-2 text-sm">
        {filtered.map((d, i) => (
          <li key={d.status} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="text-ink/75">{d.status}</span>
            <span className="font-semibold text-forest">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

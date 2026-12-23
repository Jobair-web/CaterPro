import { Card } from "./ui";
import { cn } from "@/lib/utils";

/** Responsive table: scrolls horizontally on mobile instead of breaking layout. */
export function DataTable({ headers, children, minWidth = 720 }: {
  headers: string[]; children: React.ReactNode; minWidth?: number;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full text-left text-sm" style={{ minWidth }}>
          <thead>
            <tr className="border-b border-forest/10 bg-ivory">
              {headers.map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap text-ink/55 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/8">{children}</tbody>
        </table>
      </div>
    </Card>
  );
}
export function Td({ className, children }: { className?: string; children: React.ReactNode }) {
  return <td className={cn("px-4 py-3.5 align-middle whitespace-nowrap text-ink/85", className)}>{children}</td>;
}

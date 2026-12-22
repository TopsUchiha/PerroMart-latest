/** Single-series charts drawn with plain elements: no library, readable without JavaScript. */
export interface Point {
  label: string
  value: number
}

export function ColumnChart({ title, data, format = String }: { title: string; data: Point[]; format?: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 0)
  if (max === 0) return <p className="py-10 text-center text-sm text-muted-foreground">No data for these dates.</p>
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="sr-only">{title}</figcaption>
      <p aria-hidden className="text-xs text-muted-foreground">Highest: {format(max)}</p>
      <div className="flex h-40 items-stretch gap-0.5 border-b border-border">
        {data.map((d, i) => (
          <div key={d.label} tabIndex={0} aria-label={`${d.label}: ${format(d.value)}`} className="group relative flex min-w-0 flex-1 items-end justify-center outline-none hover:bg-muted focus-visible:bg-muted">
            <div className="w-full max-w-8 rounded-t bg-chart-1" style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 2 : 0 }} />
            <div aria-hidden className={`pointer-events-none absolute top-0 z-10 hidden whitespace-nowrap rounded-md border border-border bg-popover px-2 py-1 text-xs shadow-md group-hover:block group-focus-visible:block ${i < data.length / 2 ? 'left-0' : 'right-0'}`}>
              {d.label}: <strong>{format(d.value)}</strong>
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-xs text-muted-foreground">
        <span>{data[0].label}</span>
        {data.length > 1 && <span>{data.at(-1)!.label}</span>}
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer text-muted-foreground">View as table</summary>
        <table className="mt-2 w-full">
          <tbody>
            {data.filter((d) => d.value).map((d) => (
              <tr key={d.label} className="border-b border-border">
                <th scope="row" className="py-1 text-left font-normal">{d.label}</th>
                <td className="py-1 text-right tabular-nums">{format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

export function BarList({ data, format = String }: { data: Point[]; format?: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 0)
  if (max === 0) return <p className="py-10 text-center text-sm text-muted-foreground">No data for these dates.</p>
  return (
    <ul className="flex flex-col gap-3">
      {data.map((d) => (
        <li key={d.label} className="flex flex-col gap-1">
          <div className="flex justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{d.label}</span>
            <span className="shrink-0 tabular-nums">{format(d.value)}</span>
          </div>
          <div aria-hidden className="h-2">
            <div className="h-full rounded-r bg-chart-1" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ConditionChecklist({ items }: { items: { label: string; value: string }[] }) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-card border border-border bg-surface p-5">
      <h2 className="text-sm font-semibold text-ink">Inspection Report</h2>
      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between border-b border-border pb-2 text-sm">
            <dt className="text-muted">{item.label}</dt>
            <dd className="font-medium text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

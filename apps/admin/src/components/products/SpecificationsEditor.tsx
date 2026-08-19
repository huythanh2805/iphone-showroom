"use client";

import { useState } from "react";

export interface SpecRow {
  group: string;
  label: string;
  value: string;
}

export function SpecificationsEditor({ initial = [] }: { initial?: SpecRow[] }) {
  const [rows, setRows] = useState<SpecRow[]>(initial.length > 0 ? initial : []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="label">Specifications</label>
        <button
          type="button"
          onClick={() => setRows((r) => [...r, { group: "General", label: "", value: "" }])}
          className="text-xs font-medium text-accent hover:underline"
        >
          + Add spec
        </button>
      </div>

      <div className="mt-2 space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
            <input
              name="spec_group"
              defaultValue={row.group}
              placeholder="Group (e.g. Display)"
              className="input"
            />
            <input name="spec_label" defaultValue={row.label} placeholder="Label" className="input" />
            <input name="spec_value" defaultValue={row.value} placeholder="Value" className="input" />
            <button
              type="button"
              onClick={() => setRows((r) => r.filter((_, i) => i !== index))}
              className="rounded-lg border border-border px-2 text-xs text-muted hover:bg-background"
            >
              Remove
            </button>
          </div>
        ))}
        {rows.length === 0 ? <p className="text-xs text-muted">No specifications added.</p> : null}
      </div>
    </div>
  );
}

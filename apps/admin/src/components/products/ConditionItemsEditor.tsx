"use client";

import { useState } from "react";

export interface ConditionRow {
  label: string;
  value: string;
}

const SUGGESTED_LABELS = ["Exterior", "Display", "Battery", "Camera", "Face ID", "True Tone", "iCloud", "IMEI"];

export function ConditionItemsEditor({ initial = [] }: { initial?: ConditionRow[] }) {
  const [rows, setRows] = useState<ConditionRow[]>(
    initial.length > 0 ? initial : [{ label: "Exterior", value: "" }],
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="label">Inspection Checklist</label>
        <button
          type="button"
          onClick={() => setRows((r) => [...r, { label: "", value: "" }])}
          className="text-xs font-medium text-accent hover:underline"
        >
          + Add item
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">Suggested: {SUGGESTED_LABELS.join(", ")}</p>

      <div className="mt-2 space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <input name="condition_label" defaultValue={row.label} placeholder="Label" className="input" />
            <input name="condition_value" defaultValue={row.value} placeholder="Value" className="input" />
            <button
              type="button"
              onClick={() => setRows((r) => r.filter((_, i) => i !== index))}
              className="rounded-lg border border-border px-2 text-xs text-muted hover:bg-background"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

function ConfirmSubmit({ label, confirmMessage }: { label: string; confirmMessage: string }) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
      className="text-sm font-medium text-red-600 hover:underline"
    >
      {label}
    </button>
  );
}

export function DeleteButton({
  action,
  hiddenFields,
  label = "Delete",
  confirmMessage = "Are you sure? This cannot be undone.",
}: {
  action: (formData: FormData) => Promise<void>;
  hiddenFields?: Record<string, string>;
  label?: string;
  confirmMessage?: string;
}) {
  return (
    <form action={action}>
      {hiddenFields
        ? Object.entries(hiddenFields).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))
        : null}
      <ConfirmSubmit label={label} confirmMessage={confirmMessage} />
    </form>
  );
}

"use client";

import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { uploadMediaAction, type FormState } from "@/lib/actions/media.actions";

const initialState: FormState = {};

export function UploadForm() {
  const [state, formAction] = useFormState(uploadMediaAction, initialState);

  return (
    <form action={formAction} className="card flex flex-wrap items-center gap-3">
      <input
        type="file"
        name="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        required
        className="text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-background file:px-4 file:py-2 file:text-sm file:font-medium"
      />
      <SubmitButton size="sm">Upload</SubmitButton>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
    </form>
  );
}

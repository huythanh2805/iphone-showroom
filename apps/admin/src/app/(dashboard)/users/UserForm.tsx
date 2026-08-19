"use client";

import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { createUserAction, type FormState } from "@/lib/actions/users.actions";

const initialState: FormState = {};

export function CreateUserForm() {
  const [state, formAction] = useFormState(createUserAction, initialState);

  return (
    <form action={formAction} className="card space-y-4">
      <h2 className="text-sm font-semibold text-ink">Add Staff User</h2>
      <div>
        <label className="label">Name</label>
        <input name="name" required className="input mt-2" />
      </div>
      <div>
        <label className="label">Email</label>
        <input name="email" type="email" required className="input mt-2" />
      </div>
      <div>
        <label className="label">Temporary Password</label>
        <input name="password" type="password" required minLength={8} className="input mt-2" />
      </div>
      <div>
        <label className="label">Role</label>
        <select name="role" defaultValue="STAFF" className="input mt-2">
          <option value="ADMIN">Admin</option>
          <option value="STAFF">Staff</option>
          <option value="EDITOR">Editor</option>
        </select>
      </div>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton>Add User</SubmitButton>
    </form>
  );
}

"use client";

import { useFormState } from "react-dom";
import type { StoreInfoDto } from "@repo/types";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { updateStoreAction, type FormState } from "@/lib/actions/store.actions";

const initialState: FormState = {};

export function StoreInfoForm({ store }: { store: StoreInfoDto }) {
  const [state, formAction] = useFormState(updateStoreAction, initialState);

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      <div className="card space-y-4">
        <div>
          <label className="label">Store Name</label>
          <input name="name" defaultValue={store.name} required className="input mt-2" />
        </div>
        <div>
          <label className="label">Tagline</label>
          <input name="tagline" defaultValue={store.tagline ?? ""} className="input mt-2" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea name="description" defaultValue={store.description ?? ""} rows={3} className="input mt-2" />
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="text-sm font-semibold text-ink">Contact</h2>
        <div>
          <label className="label">Phone</label>
          <input name="phone" defaultValue={store.phone ?? ""} className="input mt-2" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Zalo Link</label>
            <input name="zaloLink" defaultValue={store.zaloLink ?? ""} className="input mt-2" />
          </div>
          <div>
            <label className="label">Messenger Link</label>
            <input name="messengerLink" defaultValue={store.messengerLink ?? ""} className="input mt-2" />
          </div>
          <div>
            <label className="label">Facebook</label>
            <input name="facebookLink" defaultValue={store.facebookLink ?? ""} className="input mt-2" />
          </div>
          <div>
            <label className="label">Instagram</label>
            <input name="instagramLink" defaultValue={store.instagramLink ?? ""} className="input mt-2" />
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="text-sm font-semibold text-ink">SEO Defaults</h2>
        <div>
          <label className="label">Default SEO Title</label>
          <input name="defaultSeoTitle" className="input mt-2" />
        </div>
        <div>
          <label className="label">Default SEO Description</label>
          <textarea name="defaultSeoDescription" rows={2} className="input mt-2" />
        </div>
      </div>

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton>Save Store Info</SubmitButton>
    </form>
  );
}

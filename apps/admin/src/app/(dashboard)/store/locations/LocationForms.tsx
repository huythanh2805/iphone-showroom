"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import type { StoreLocationDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { DeleteButton } from "@/components/ui/DeleteButton";
import {
  createLocationAction,
  deleteLocationAction,
  updateHoursAction,
  updateLocationAction,
  type FormState,
} from "@/lib/actions/store.actions";

const initialState: FormState = {};
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function CreateLocationForm() {
  const [state, formAction] = useFormState(createLocationAction, initialState);

  return (
    <form action={formAction} className="card space-y-4">
      <h2 className="text-sm font-semibold text-ink">Add Location</h2>
      <div>
        <label className="label">Name</label>
        <input name="name" required className="input mt-2" />
      </div>
      <div>
        <label className="label">Address</label>
        <input name="addressLine" required className="input mt-2" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Ward/District</label>
          <input name="ward" className="input mt-2" />
        </div>
        <div>
          <label className="label">City</label>
          <input name="city" required className="input mt-2" />
        </div>
      </div>
      <div>
        <label className="label">Phone</label>
        <input name="phone" className="input mt-2" />
      </div>
      <div>
        <label className="label">Map Embed URL</label>
        <input name="mapEmbedUrl" className="input mt-2" placeholder="https://www.google.com/maps/embed?..." />
      </div>
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input type="checkbox" name="isPrimary" className="h-4 w-4" />
        Primary location
      </label>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton>Add Location</SubmitButton>
    </form>
  );
}

export function LocationCard({ location }: { location: StoreLocationDto }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editState, editAction] = useFormState(updateLocationAction, initialState);

  useEffect(() => {
    if (editState !== initialState && !editState.error) setIsEditing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editState]);

  const hoursByDay = new Map(location.businessHours.map((h) => [h.dayOfWeek, h]));

  return (
    <div className="card space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">{location.name}</p>
          <p className="text-xs text-muted">
            {location.addressLine}
            {location.ward ? `, ${location.ward}` : ""}, {location.city}
          </p>
        </div>
        {location.isPrimary ? <Badge tone="accent">Primary</Badge> : null}
      </div>

      {isEditing ? (
        <form action={editAction} className="space-y-3 rounded-lg border border-border bg-background p-4">
          <input type="hidden" name="id" value={location.id} />
          <div>
            <label className="label">Name</label>
            <input name="name" defaultValue={location.name} className="input mt-2" />
          </div>
          <div>
            <label className="label">Address</label>
            <input name="addressLine" defaultValue={location.addressLine} className="input mt-2" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Ward</label>
              <input name="ward" defaultValue={location.ward ?? ""} className="input mt-2" />
            </div>
            <div>
              <label className="label">City</label>
              <input name="city" defaultValue={location.city} className="input mt-2" />
            </div>
          </div>
          <div>
            <label className="label">Phone</label>
            <input name="phone" defaultValue={location.phone ?? ""} className="input mt-2" />
          </div>
          <div>
            <label className="label">Map Embed URL</label>
            <input name="mapEmbedUrl" defaultValue={location.mapEmbedUrl ?? ""} className="input mt-2" />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="isPrimary" defaultChecked={location.isPrimary} className="h-4 w-4" />
              Primary
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4" />
              Active
            </label>
          </div>
          {editState.error ? <p className="text-sm text-red-600">{editState.error}</p> : null}
          <div className="flex gap-2">
            <SubmitButton size="sm">Save</SubmitButton>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-accent hover:underline"
          >
            Edit
          </button>
          <DeleteButton
            action={deleteLocationAction}
            hiddenFields={{ id: location.id }}
            confirmMessage={`Delete "${location.name}"?`}
          />
        </div>
      )}

      <form action={updateHoursAction} className="border-t border-border pt-4">
        <input type="hidden" name="locationId" value={location.id} />
        <p className="label mb-2">Business Hours</p>
        <div className="space-y-2">
          {DAY_NAMES.map((day, dayOfWeek) => {
            const hour = hoursByDay.get(dayOfWeek);
            return (
              <div key={dayOfWeek} className="grid grid-cols-[100px_1fr_1fr_auto] items-center gap-2 text-sm">
                <span className="text-muted">{day}</span>
                <input
                  type="time"
                  name={`open_${dayOfWeek}`}
                  defaultValue={hour?.openTime ?? "09:00"}
                  className="input"
                />
                <input
                  type="time"
                  name={`close_${dayOfWeek}`}
                  defaultValue={hour?.closeTime ?? "20:00"}
                  className="input"
                />
                <label className="flex items-center gap-1.5 text-xs text-muted">
                  <input
                    type="checkbox"
                    name={`closed_${dayOfWeek}`}
                    defaultChecked={hour?.isClosed ?? false}
                    className="h-3.5 w-3.5"
                  />
                  Closed
                </label>
              </div>
            );
          })}
        </div>
        <div className="mt-3">
          <SubmitButton size="sm">Save Hours</SubmitButton>
        </div>
      </form>
    </div>
  );
}

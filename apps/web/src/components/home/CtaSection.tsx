import type { StoreInfoDto } from "@repo/types";
import { ContactButtons } from "@/components/product/ContactButtons";

export function CtaSection({ store }: { store: StoreInfoDto | null }) {
  return (
    <section className="border-t border-border bg-ink">
      <div className="container-page flex flex-col items-center gap-4 py-16 text-center">
        <h2 className="text-2xl font-semibold text-white sm:text-3xl">Ready to find your next iPhone?</h2>
        <p className="max-w-md text-sm text-white/70">
          Reach out and our team will help you pick the right model, storage, and condition for your budget.
        </p>
        <div className="rounded-full bg-white p-1.5">
          <ContactButtons store={store} compact />
        </div>
      </div>
    </section>
  );
}

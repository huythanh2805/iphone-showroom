import { Button } from "@repo/ui";
import type { StoreInfoDto } from "@repo/types";

export function ContactButtons({ store, compact = false }: { store: StoreInfoDto | null; compact?: boolean }) {
  const phone = store?.phone ?? "+84900000000";

  return (
    <div className={`flex flex-wrap gap-3 ${compact ? "" : "mt-6"}`}>
      <a href={`tel:${phone}`} className="flex-1 sm:flex-none">
        <Button className="w-full" size="lg">
          Call Now
        </Button>
      </a>
      {store?.zaloLink ? (
        <a href={store.zaloLink} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none">
          <Button variant="secondary" size="lg" className="w-full">
            Zalo
          </Button>
        </a>
      ) : null}
      {store?.messengerLink ? (
        <a href={store.messengerLink} target="_blank" rel="noreferrer" className="flex-1 sm:flex-none">
          <Button variant="secondary" size="lg" className="w-full">
            Messenger
          </Button>
        </a>
      ) : null}
    </div>
  );
}

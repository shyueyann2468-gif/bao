import { Header } from "@/components/Header";
import { MenuItemCard } from "@/components/MenuItemCard";
import { ViewCartBar } from "@/components/ViewCartBar";
import { MENU, BUSINESS } from "@/data/menu";

const CATEGORIES = ["Steamed", "Baked", "Box Sets"] as const;

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 pb-8 pt-4">
        <p className="mb-4 rounded-xl bg-brand-light/15 px-3 py-2 text-xs text-brand-dark">
          📍 Pickup only · {BUSINESS.pickupAddress} · {BUSINESS.pickupHoursNote}
        </p>
        {CATEGORIES.map((category) => {
          const items = MENU.filter((item) => item.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category} className="mb-6">
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">
                {category}
              </h2>
              <div className="flex flex-col gap-2.5">
                {items.map((item) => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          );
        })}
      </main>
      <ViewCartBar />
    </>
  );
}

import { BUSINESS } from "@/data/menu";

export function Header({ title, subtitle }: { title?: string; subtitle?: string }) {
  return (
    <header className="safe-top sticky top-0 z-10 bg-brand px-4 pb-4 pt-3 text-white">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🥟</span>
        <div>
          <h1 className="text-lg font-bold leading-tight">{title ?? BUSINESS.name}</h1>
          <p className="text-xs text-white/85">{subtitle ?? BUSINESS.tagline}</p>
        </div>
      </div>
    </header>
  );
}

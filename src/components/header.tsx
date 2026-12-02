"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { APP_NAME } from "@/lib/config";
import { rupees, useApp, useCart } from "./providers";

export interface NavCategory {
  id: number;
  name: string;
  emoji: string;
  href: string;
}

export function Header({ navCategories = [] }: { navCategories?: NavCategory[] }) {
  const { location, openPanel, userEmail } = useApp();
  const { count, approxTotal } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="bg-brand px-4 py-1 text-center text-[11px] font-medium text-white">
        ✨ Free Delivery on All Orders · Cash on Delivery (COD) Available · 7-Day Easy Returns
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
        <Link href="/" className="shrink-0 text-2xl font-black tracking-tight text-brand">
          {APP_NAME.toLowerCase()}
          <span className="text-accent">.</span>
        </Link>

        <button onClick={() => openPanel("location")} className="hidden min-w-0 shrink-0 flex-col items-start text-left sm:flex sm:w-48">
          <span className="text-xs font-bold text-brand-700">🚚 Free Delivery</span>
          <span className="w-full truncate text-xs text-zinc-600">{location?.label ?? "Select city / pincode"} ▾</span>
        </button>

        <Suspense fallback={<div className="flex-1" />}>
          <SearchBox />
        </Suspense>

        <Link href="/orders" className="hidden text-sm font-medium text-zinc-700 hover:text-brand md:block">
          Orders
        </Link>

        <Link href={userEmail ? "/account" : "/login"} className="hidden text-sm font-medium text-zinc-700 hover:text-brand md:block">
          {userEmail ? "Account" : "Login"}
        </Link>

        <button
          onClick={() => openPanel("cart")}
          className={`flex h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-white transition ${count ? "bg-brand hover:bg-brand-700" : "bg-zinc-400 hover:bg-zinc-500"}`}
        >
          <span aria-hidden>🛍️</span>
          {count ? (
            <span className="flex flex-col leading-tight text-left">
              <span className="text-xs">{count} item{count > 1 ? "s" : ""}</span>
              <span className="text-xs font-bold">{rupees(Math.round(approxTotal))}</span>
            </span>
          ) : (
            <span>Cart</span>
          )}
        </button>
      </div>

      {navCategories.length > 0 && (
        <nav aria-label="Categories" className="border-t border-zinc-100 bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5">
            {navCategories.map((c) => (
              <Link
                key={c.id}
                href={c.href}
                className="shrink-0 rounded-full px-3 py-1 text-xs font-medium text-zinc-700 transition hover:bg-brand-50 hover:text-brand"
              >
                {c.emoji} {c.name}
              </Link>
            ))}
          </div>
        </nav>
      )}

      <button onClick={() => openPanel("location")} className="block w-full truncate border-t border-zinc-100 px-4 py-1.5 text-left text-xs sm:hidden">
        <b className="text-brand-700">Free Delivery</b> · {location?.label ?? "Select city / pincode"} ▾
      </button>
    </header>
  );
}

function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    timer.current = setTimeout(async () => {
      const res = await fetch(`/api/search?suggest=${encodeURIComponent(q.trim())}`);
      if (res.ok) setSuggestions((await res.json()).suggestions);
    }, 180);
  }, [q]);

  const go = (term: string) => {
    if (!term.trim()) return;
    setOpen(false);
    router.push(`/s?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <form
      className="relative min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        go(q);
      }}
    >
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder='Try Saree, Kurti, Earbuds, or "kurti under ₹400"'
        className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 text-sm outline-none focus:border-brand focus:bg-white"
        aria-label="Search products"
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg">
          {suggestions.map((s) => (
            <li key={s}>
              <button type="button" onMouseDown={() => go(s)} className="block w-full px-4 py-2 text-left text-sm hover:bg-brand-50">
                🔍 {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

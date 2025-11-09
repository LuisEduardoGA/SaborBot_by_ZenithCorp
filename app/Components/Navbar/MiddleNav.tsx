"use client";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Ingredient = { name: string; measure: string };
type Recipe = {
  id: string | number;
  title: string;
  image?: string;
  ingredients: Ingredient[];
  instructions: string;
  category: string[];
  tags?: string[];
};
type ApiList = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  items: Recipe[];
};
type StoredItem = { id?: string | number; Id?: string | number };

export default function MiddleNav() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [whishlistCount, setWishlistCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Recipe[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = searchParams.get("q") || "";
    if (!query) setQuery(q);
  }, [searchParams]); // eslint-disable-line

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    const handle = setTimeout(async () => {
      try {
        setLoading(true);
        const cat = searchParams.get("categoria") || "";
        const tag = searchParams.get("tag") || "";
        const qs = new URLSearchParams({
          q: query.trim(),
          page: "1",
          limit: "9",
          ...(cat ? { categoria: cat } : {}),
          ...(tag ? { tag } : {}),
        });
        const res = await fetch(`/api/recipes?${qs.toString()}`, { cache: "no-store" });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as ApiList;
        setResults(data.items || []);
        setOpen(true);
        setActiveIdx(-1);
      } catch {
        setResults([]);
        setOpen(false);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query, searchParams]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min((results?.length ?? 0) - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(-1, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIdx >= 0 && results[activeIdx]) {
        router.push(`/UI-Components/Shop?id=${results[activeIdx].id}`);
        setOpen(false);
      } else {
        const qs = new URLSearchParams({ q: query.trim() });
        router.push(`/UI-Components/Shop?${qs.toString()}`);
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const submitSearch = () => {
    if (!query.trim()) return;
    const qs = new URLSearchParams({ q: query.trim() });
    router.push(`/UI-Components/Shop?${qs.toString()}`);
    setOpen(false);
  };

  // Maneja sesión y contador correctamente solo en cliente
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    setIsLoggedIn(!!token);

    const loadCounts = async () => {
      if (token) {
        try {
          // Usar /api/favoritos/all para obtener TODAS las recetas (JSON + ChatBot)
          const res = await fetch("/api/favoritos/all", { headers: { Authorization: `Bearer ${token}` } });
          if (!res.ok) throw new Error();
          const data = await res.json();
          setWishlistCount(data.length);
        } catch {
          setWishlistCount(0);
        }
      } else {
        const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
        const uniqueWishlist = new Set((wishlist as StoredItem[]).map((i) => i.Id ?? i.id));
        setWishlistCount(uniqueWishlist.size);
      }
    };
    loadCounts();
    window.addEventListener("storageUpdate", loadCounts);
    return () => window.removeEventListener("storageUpdate", loadCounts);
  }, []);

  return (
    <div className="w-full bg-[var(--prim-light)] border-b border-gray-300 relative z-[70] overflow-visible">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-0 py-4 px-[var(--page-x)] overflow-visible">
        {/* 🧠 Logo */}
        <Link href="/" className="text-2xl sm:text-3xl font-bold Merienda text-black">
          Sabor<span className="text-[var(--prim-color)]">Bot</span>
        </Link>

        {/* 🔍 Buscador */}
        <div className="md:flex-1 flex justify-center order-2 md:order-none w-full">
          <div
            ref={boxRef}
            className="relative z-[80] w-full md:w-[var(--searchW)] md:flex-none md:mx-4 overflow-visible"
          >
            <div className="flex w-full">
              <input
                ref={inputRef}
                type="text"
                placeholder="Buscar: platillo, ingrediente o paso…"
                className="flex-1 border px-3 py-2 rounded-l-lg border-gray-400 outline-none bg-white text-[length:var(--search-text)]"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length && setOpen(true)}
                onKeyDown={onKeyDown}
                aria-label="Buscar recetas"
              />
              <button
                onClick={submitSearch}
                className="bg-[var(--prim-color)] text-white px-3 rounded-r-lg cursor-pointer hover:opacity-90"
                aria-label="Ejecutar búsqueda"
              >
                <i className="bi bi-search" />
              </button>
            </div>
            {/* Dropdown de resultados */}
            {open && (
              <div
                role="listbox"
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-md shadow-2xl z-[12000]
                      p-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-2 sm:gap-3 max-h-[520px] overflow-y-auto"
              >
                {loading && (
                  <div className="px-3 py-2 text-sm text-gray-500 col-span-full">Buscando…</div>
                )}
                {!loading && results.length === 0 && (
                  <div className="px-3 py-2 text-sm text-gray-500 col-span-full">
                    Sin resultados. Presiona Enter para buscar en el recetario.
                  </div>
                )}
                {!loading &&
                  results.map((r, idx) => (
                    <Link
                      key={r.id}
                      href={`/UI-Components/Shop?id=${r.id}`}
                      onClick={() => setOpen(false)}
                      className={`flex flex-col p-2 rounded border border-gray-200 hover:shadow-md transition
                        ${idx === activeIdx ? "bg-neutral-50" : ""}`}
                      role="option"
                      aria-selected={idx === activeIdx}
                    >
                      <div className="relative w-full aspect-square sm:aspect-[4/3] rounded overflow-hidden bg-neutral-100">
                        <Image
                          src={r.image || "/placeholder-recipe.jpg"}
                          alt={r.title}
                          fill
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 260px"
                          className="object-cover"
                        />
                      </div>
                      <h4 className="mt-2 text-[0.85rem] sm:text-[0.95rem] font-semibold line-clamp-2 text-center">
                        {r.title}
                      </h4>
                      <p className="text-[0.7rem] sm:text-xs text-gray-500 line-clamp-1 text-center">
                        {(r.category || []).slice(0, 3).join(" · ") || "Sin categoría"}
                      </p>
                      <p className="text-[0.65rem] sm:text-[11px] text-gray-500 text-center">
                        {(r.ingredients?.length ?? 0)} ingredientes
                      </p>
                    </Link>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* ❤️ Wishlist / Favoritos */}
        <div className="hidden md:flex items-center space-x-6">
          {isLoggedIn && (
            <Link href="/UI-Components/Pages/wishlist" className="relative inline-flex">
              <i className="bi bi-heart text-gray-600 text-2xl leading-none hover:text-[var(--prim-color)] transition-all" />
              {whishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[var(--prim-color)] text-white text-[10px] w-5 h-5 rounded-full grid place-items-center">
                  {whishlistCount}
                </span>
              )}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

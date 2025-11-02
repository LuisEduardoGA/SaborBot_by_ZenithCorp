"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

// Tipos de tu API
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

type TagBucket = {
  name: string;
  count: number;
  recipes: Recipe[];
};

export default function Vendors() {
  const [items, setItems] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  const bgColors = [
    "#F8EAE4",
    "#DEE6F3",
    "#DAF2DB",
    "#EBF1DA",
    "#FAF6E6",
    "#E6F6F6",
    "#F6E6F6",
    "#F8EAE4",
  ];

  useEffect(() => {
    let aborted = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/recipes?limit=9999", { cache: "no-store" });
        if (!res.ok) throw new Error("No se pudieron cargar los tags.");
        const data = (await res.json()) as ApiList;
        if (aborted) return;
        setItems(data.items || []);
      } catch {
        if (!aborted) setItems([]);
      } finally {
        if (!aborted) setLoading(false);
      }
    })();
    return () => {
      aborted = true;
    };
  }, []);

  const topTags: TagBucket[] = useMemo(() => {
    const map = new Map<string, Recipe[]>();
    const usedRecipeIds = new Set<string | number>();

    // Agrupar por tag
    items.forEach((r) => {
      (r.tags || []).forEach((t) => {
        const name = (t || "").trim();
        if (!name) return;
        if (!map.has(name)) map.set(name, []);
        const arr = map.get(name)!;
        const existsInTag = arr.some((recipe) => recipe.id === r.id);
        if (!existsInTag && arr.length < 12) arr.push(r);
      });
    });

    const buckets = Array.from(map.entries()).map(([name, arr]) => ({
      name,
      count: arr.length,
      recipes: arr,
    }));

    // Ordenar, filtrar vacíos y limitar a 4
    const sorted = buckets
      .filter((b) => b.recipes.length > 0)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));

    const uniqueTags: TagBucket[] = [];
    for (const tag of sorted) {
      const uniqueRecipes = tag.recipes.filter((r) => !usedRecipeIds.has(r.id));
      uniqueRecipes.forEach((r) => usedRecipeIds.add(r.id));
      if (uniqueRecipes.length > 0) {
        uniqueTags.push({ ...tag, recipes: uniqueRecipes });
      }
      if (uniqueTags.length >= 4) break;
    }

    return uniqueTags;
  }, [items]);

  return (
    <div className="px-[8%] lg:px-[12%] py-10">
      {/* ---------- TITULO ---------- */}
      <div className="title my-10 w-full flex flex-col lg:flex-row justify-between items-start gap-5">
        <h2 className="Unbounded text-2xl sm:text-3xl md:text-4xl font-normal leading-tight">
          Tags destacados
        </h2>
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando tags…</p>
      ) : topTags.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 gap-y-16 mt-10">
          {topTags.map((tagBucket, index) => {
            const bg = bgColors[index % bgColors.length];
            const thumbs = tagBucket.recipes.slice(0, 3);

            return (
              <div
                key={tagBucket.name}
                className="best-sale-banner border border-gray-200 relative rounded-2xl p-5 shadow hover:shadow-lg hover:-translate-y-2 transition-all duration-300 bg-white"
                style={{ backgroundColor: bg }}
              >
                {/* Círculo superior */}
                <div className="flex flex-col items-center mb-3">
                  <div
                    className="absolute -top-9 w-[120px] h-[120px] rounded-full border-t border-gray-300 p-4 flex items-center justify-center"
                    style={{ backgroundColor: bg }}
                    aria-hidden
                  >
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                      <i className="bi bi-hash text-4xl text-[var(--prim-color)]" />
                    </div>
                  </div>

                  {/* Título del tag */}
                  <div className="mt-20 text-center">
                    <h3 className="text-2xl font-semibold hover:text-[var(--prim-color)] transition">
                      {tagBucket.name}
                    </h3>
                    <p className="text-gray-600 text-sm mt-1">
                      {tagBucket.count}{" "}
                      {tagBucket.count === 1 ? "receta" : "recetas"}
                    </p>
                  </div>
                </div>

                {/* Miniaturas llenas (sin fondo blanco) */}
                <div className="flex flex-col items-center mt-5">
                  <div className="flex justify-center gap-3">
                    {thumbs.slice(0, 2).map((r) => (
                      <Link
                        key={r.id}
                        href={`/UI-Components/Shop?id=${r.id}`}
                        className="tag-thumb w-[85px] h-[85px] relative rounded-full overflow-hidden hover:scale-105 transition-all duration-300 shadow-sm"
                        title={r.title}
                      >
                        <Image
                          src={r.image || "/placeholder-recipe.jpg"}
                          alt={r.title}
                          fill
                          className="object-cover absolute inset-0 rounded-full"
                        />
                      </Link>
                    ))}
                  </div>

                  {thumbs[2] && (
                    <div className="mt-4 flex justify-center">
                      <Link
                        href={`/UI-Components/Shop?id=${thumbs[2].id}`}
                        className="tag-thumb w-[85px] h-[85px] relative rounded-full overflow-hidden hover:scale-105 transition-all duration-300 shadow-sm"
                        title={thumbs[2].title}
                      >
                        <Image
                          src={thumbs[2].image || "/placeholder-recipe.jpg"}
                          alt={thumbs[2].title}
                          fill
                          className="object-cover absolute inset-0 rounded-full"
                        />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-gray-500">No encontramos tags todavía.</p>
      )}
    </div>
  );
}

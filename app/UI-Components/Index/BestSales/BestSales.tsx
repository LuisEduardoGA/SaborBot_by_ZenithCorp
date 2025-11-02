"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

type Ingredient = { name: string; measure: string };
type Recipe = {
  id: string | number;
  title: string;
  image?: string;
  ingredients: Ingredient[];
  instructions: string;
  category: string[];
};

type ApiList = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  items: Recipe[];
};

export default function BestSales() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let aborted = false;
    (async () => {
      try {
        setLoading(true);
        // 🔹 Cargar solo 4 recetas
        const res = await fetch("/api/recipes?limit=4", { cache: "no-store" });
        if (!res.ok)
          throw new Error("No se pudieron cargar las recetas destacadas.");
        const data = (await res.json()) as ApiList;
        if (aborted) return;
        setRecipes(data.items || []);
      } catch {
        if (!aborted) setRecipes([]);
      } finally {
        if (!aborted) setLoading(false);
      }
    })();
    return () => {
      aborted = true;
    };
  }, []);

  return (
    <div className="px-[8%] lg:px-[12%] py-10">
      <div className="flex flex-col lg:flex-row items-start gap-5">
        {/* ---------- GRID DE 4 RECETAS ---------- */}
        <div className="w-full lg:w-2/3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {loading ? (
              <p className="text-gray-500">Cargando…</p>
            ) : recipes.length ? (
              recipes.map((r) => (
                <article
                  key={r.id}
                  className="border border-gray-300 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-all hover:border-[var(--prim-color)] duration-300"
                >
                  <div className="lg:flex lg:items-center lg:gap-6">
                    {/* Imagen más alta pero mismo ancho */}
                    <div className="relative w-full lg:w-2/5 aspect-[16/11] rounded-md overflow-hidden bg-neutral-100">
                      <Image
                        src={r.image || "/placeholder-recipe.jpg"}
                        alt={r.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>

                    {/* Contenido */}
                    <div className="space-y-2 mt-5 lg:mt-0 w-full lg:w-3/5">
                      <h3 className="text-lg font-semibold Unbounded hover:text-[var(--prim-color)] transition">
                        {r.title}
                      </h3>

                      {/* 🔹 Solo número de ingredientes */}
                      <p className="text-sm text-gray-500">
                        {r.ingredients?.length || 0} ingredientes
                      </p>

                      {/* Botones */}
                      <div className="flex gap-2 mt-3">
                        <Link
                          href={`/UI-Components/Shop?id=${r.id}`}
                          className="px-4 py-2 text-sm font-medium text-[var(--prim-color)] bg-[var(--prim-light)]
                                     rounded-md hover:bg-[var(--prim-color)] hover:text-white transition flex items-center gap-2"
                        >
                          Ver más <i className="bi bi-journal-text" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p className="text-gray-500">
                No hay recetas destacadas por ahora.
              </p>
            )}
          </div>
        </div>

        {/* ---------- CONSEJO DEL DÍA ---------- */}
        <aside className="w-full lg:w-1/3 p-8 rounded-2xl border border-gray-200 bg-[var(--prim-light)] shadow-sm">
          <div className="flex flex-col items-start">
            <span className="inline-flex items-center gap-2 text-[var(--prim-color)] font-semibold bg-white px-3 py-1 rounded-full">
              <i className="bi bi-stars" /> Consejo
            </span>
            <h3 className="text-2xl Merienda my-4 text-[var(--prim-color)]">
              ¡Genera imágenes con SaborBot!
            </h3>
            <p className="font-medium text-gray-700 mb-4">
              Si inicias sesión, podrás pedirle al chatbot imágenes de
              platillos, ideas para plating y mucho más.
            </p>
            <Link
              href="/UI-Components/ChatBot_Big"
              className="mt-3 px-6 py-3 text-base font-medium border border-[var(--prim-color)] text-[var(--prim-color)] 
             rounded-md hover:bg-[var(--prim-color)] hover:text-white transition flex items-center gap-2 cursor-pointer"
              title="Habla con SaborBot"
            >
              Habla con SaborBot <i className="bi bi-robot text-lg" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

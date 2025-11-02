"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import Image, { StaticImageData } from "next/image";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import toast from "react-hot-toast";

import Deal1 from "@/public/Deals-img1.png";
import Deal2 from "@/public/Deals-img2.png";
import Deal3 from "@/public/Deals-img3.png";

type DealItem = {
  image: StaticImageData;
  title: string;
  description?: string;
};

const dealsData: DealItem[] = [
  { image: Deal1, title: "Sabores de México", description: "Explora nuevas opciones" },
  { image: Deal2, title: "¿Qué cocino hoy?", description: "Pregunta a SaborBot" },
  { image: Deal3, title: "Clásicos imperdibles", description: "Encuentra tus favoritos" },
];

type Ingredient = { name: string; measure: string };
type Recipe = {
  id: string | number;
  title: string;
  image?: string;
  ingredients?: Ingredient[];
  category?: string[];
};
type ApiList = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  items: Recipe[];
};

export default function Deals() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // 🟢 Verifica login y carga favoritos si hay token
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    if (token) {
      fetch("/api/favoritos", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setWishlist(data.map((fav: { id_receta: string }) => fav.id_receta));
          }
        })
        .catch(() => setWishlist([]));
    }
  }, []);

  // 🟠 Carga las recetas destacadas
  useEffect(() => {
    let aborted = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/recipes?limit=10", { cache: "no-store" });
        if (!res.ok) throw new Error("No se pudieron cargar las recetas destacadas.");
        const data = (await res.json()) as ApiList;
        if (!aborted) setRecipes(data.items || []);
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

  // ❤️ Maneja el guardado o eliminación de favoritos
  const handleWishlist = async (recipe: Recipe) => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast("Inicia sesión para guardar tus recetas favoritas", {
        icon: "🔐",
        style: { border: "1px solid #e5e7eb", padding: "12px", background: "#fff" },
      });
      return;
    }

    try {
      const isFavorite = wishlist.includes(String(recipe.id));
      const method = isFavorite ? "DELETE" : "POST";

      const res = await fetch("/api/favoritos", {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id_receta: recipe.id }),
      });

      if (!res.ok) throw new Error("Error al actualizar favoritos");

      if (isFavorite) {
        setWishlist((prev) => prev.filter((id) => id !== String(recipe.id)));
        toast("Receta eliminada de favoritos 💔");
      } else {
        setWishlist((prev) => [...prev, String(recipe.id)]);
        toast("Receta añadida a favoritos ❤️");
      }

      // 🔄 Actualizar contador global
      window.dispatchEvent(new Event("storageUpdate"));
    } catch {
      toast.error("Error al actualizar favoritos");
    }
  };

  return (
    <div className="px-[8%] lg:px-[12%] py-10">
      {/* ---------- TITULO ---------- */}
      <div className="title my-10 w-full flex flex-col lg:flex-row justify-between items-start gap-5">
        <h2 className="Unbounded text-2xl sm:text-3xl md:text-4xl font-normal leading-tight">
          Recetas destacadas de hoy
        </h2>
        <Link
          href="/UI-Components/Shop"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md border hover:bg-neutral-50"
        >
          Ver recetario <i className="bi bi-arrow-right" />
        </Link>
      </div>

      {/* ---------- SLIDER ---------- */}
      <Swiper
        slidesPerView={2}
        spaceBetween={20}
        loop
        modules={[Autoplay]}
        autoplay={{ delay: 1500 }}
        speed={1500}
        breakpoints={{
          1200: { slidesPerView: 2 },
          1024: { slidesPerView: 2 },
          991: { slidesPerView: 2 },
          767: { slidesPerView: 1 },
          0: { slidesPerView: 1 },
        }}
      >
        {dealsData.map((deal, index) => (
          <SwiperSlide key={index}>
            <div className="deals-wrap px-5 py-6 rounded-2xl flex flex-col lg:flex-row justify-between items-center gap-x-8 bg-[var(--prim-light)]">
              <div className="w-full lg:w-1/2 flex justify-center">
                <Image
                  src={deal.image}
                  alt={deal.title}
                  className="object-contain w-full h-44 md:h-56 lg:h-52 xl:h-64"
                />
              </div>
              <div className="w-full lg:w-1/2 text-center lg:text-left">
                <h3 className="Merienda font-bold text-2xl md:text-3xl lg:text-2xl xl:text-3xl text-[var(--prim-color)] leading-snug">
                  {deal.title}
                </h3>
                {deal.description && (
                  <p className="my-2 text-gray-800 font-normal text-sm md:text-base">
                    {deal.description}
                  </p>
                )}
                <div className="flex justify-center lg:justify-start mt-3">
                  <Link
                    href="/UI-Components/ChatBot_Big"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-bold border border-[var(--prim-color)] text-[var(--prim-color)]
                               hover:bg-[var(--prim-color)] hover:text-white transition"
                  >
                    <span className="flex items-center gap-1">
                      <i className="bi bi-robot text-lg" />
                      SaborBot
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* ---------- GRID DE RECETAS ---------- */}
      <div className="my-10">
        {loading ? (
          <p className="text-gray-500">Cargando…</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 nest-hub-grid nest-hub-max-grid justify-items-center">
            {recipes.map((r, index) => (
              <article
                key={r.id}
                className={`recipe-card border border-gray-200 rounded-2xl bg-white shadow-sm hover:shadow-md transition hover:border-[var(--prim-color)]
                            overflow-hidden flex flex-col ${
                              index === recipes.length - 1 ? "last-centered" : ""
                            }`}
              >
                <div className="relative w-full aspect-[16/10] bg-neutral-100">
                  <Image
                    src={r.image || "/placeholder-recipe.jpg"}
                    alt={r.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 20vw"
                    className="object-cover"
                  />
                  <button
                    onClick={() => handleWishlist(r)}
                    className="absolute top-2 right-2 w-10 h-10 rounded-full bg-white/90 backdrop-blur text-[var(--prim-color)]
                               flex items-center justify-center shadow hover:bg-white transition cursor-pointer"
                    title="Guardar en favoritos"
                  >
                    <i
                      className={`bi ${
                        wishlist.includes(String(r.id))
                          ? "bi-heart-fill"
                          : "bi-heart"
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4 flex flex-col">
                  <h4 className="font-semibold Unbounded leading-snug">{r.title}</h4>

                  {r.category && r.category.length > 0 && (
                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                      {r.category.slice(0, 2).join(" · ")}
                      {r.category.length > 2 ? ` +${r.category.length - 2}` : ""}
                    </div>
                  )}

                  {r.ingredients && (
                    <div className="mt-1 flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <i className="bi bi-basket" /> {r.ingredients.length} ingredientes
                    </div>
                  )}

                  <Link
                    href={`/UI-Components/Shop?id=${r.id}`}
                    className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--prim-light)]
                               px-4 py-2 text-base font-medium text-[var(--prim-color)] transition hover:bg-[var(--prim-color)] hover:text-white"
                  >
                    Ver preparación <i className="bi bi-journal-arrow-right" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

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

export default function ShortProducts() {
  const [all, setAll] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // 🧠 Verifica sesión y carga favoritos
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
            setWishlist(
              data.map((fav: { id_receta: string }) => fav.id_receta)
            );
          }
        })
        .catch(() => setWishlist([]));
    }
  }, []);

  // 🥘 Cargar recetas
  useEffect(() => {
    let aborted = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/recipes?limit=9999", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("No se pudieron cargar las recetas.");
        const data = (await res.json()) as ApiList;
        if (!aborted) setAll((data.items || []).slice(0, 40));
      } catch {
        if (!aborted) setAll([]);
      } finally {
        if (!aborted) setLoading(false);
      }
    })();
    return () => {
      aborted = true;
    };
  }, []);

  // ❤️ Manejar favoritos
  const handleWishlist = async (recipeId: string | number) => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast("Inicia sesión para guardar tus recetas favoritas", {
        icon: "🔐",
        style: { border: "1px solid #e5e7eb", padding: 12, background: "#fff" },
      });
      return;
    }

    const isFavorite = wishlist.includes(String(recipeId));
    const method = isFavorite ? "DELETE" : "POST";

    try {
      const res = await fetch("/api/favoritos", {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id_receta: recipeId }),
      });

      if (!res.ok) throw new Error();

      if (isFavorite) {
        setWishlist((prev) => prev.filter((id) => id !== String(recipeId)));
        toast("Receta eliminada de favoritos 💔");
      } else {
        setWishlist((prev) => [...prev, String(recipeId)]);
        toast("Receta añadida a favoritos ❤️");
      }

      // 🔄 Actualiza globalmente
      window.dispatchEvent(new Event("storageUpdate"));
    } catch {
      toast.error("Error al actualizar favoritos");
    }
  };

  // 🔢 Agrupa recetas
  const groups = useMemo(() => {
    const g: [Recipe[], Recipe[], Recipe[]] = [[], [], []];
    all.forEach((r, i) => g[i % 3].push(r));
    return g;
  }, [all]);

  type ColumnDef = { title: string; items: Recipe[] };
  const columns: ColumnDef[] = [
    { title: "Destacadas", items: groups[0] },
    { title: "Populares", items: groups[1] },
    { title: "De temporada", items: groups[2] },
  ];

  return (
    <div className="px-[6%] md:px-[8%] py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.map((col, idx) => (
          <div
            key={idx}
            className="flex flex-col rounded-2xl gap-3 p-3 border border-gray-300 hover:border-[var(--prim-color)]
                       transition-all duration-300 bg-white"
          >
            <div className="short-product-title bg-[var(--prim-light)] py-2 px-4 rounded-md">
              <h2 className="Unbounded text-lg md:text-xl inline-block pb-2">
                {col.title}
              </h2>
            </div>

            <div className="w-full mt-3">
              {loading ? (
                <p className="text-gray-500 px-2 py-6">Cargando…</p>
              ) : col.items.length ? (
                <Swiper
                  spaceBetween={0}
                  slidesPerView={1}
                  loop
                  speed={1000}
                  autoplay={{ delay: 3000, disableOnInteraction: false }}
                  modules={[Autoplay]}
                >
                  {[col.items, [...col.items].reverse()].map(
                    (slideItems, s) => (
                      <SwiperSlide key={s}>
                        {slideItems.slice(0, 8).map((item) => (
                          <div
                            key={item.id}
                            className="short-product w-full flex justify-between items-center gap-3 mb-3"
                          >
                            <Link
                              href={{
                                pathname: "/UI-Components/Shop",
                                query: { id: item.id },
                              }}
                              className="flex gap-3 w-full"
                            >
                              <div className="w-1/3">
                                <div className="relative w-full aspect-square rounded-xl overflow-hidden border border-gray-300">
                                  <Image
                                    src={
                                      item.image || "/placeholder-recipe.jpg"
                                    }
                                    alt={item.title}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 1024px) 40vw, 20vw"
                                  />
                                </div>
                              </div>
                              <div className="flex-1 short-product-info flex flex-col justify-center">
                                <h5 className="flex gap-1 text-gray-400 text-[11px] md:text-[12px]">
                                  <i className="bi bi-egg-fried text-[var(--prim-color)]" />
                                  {(item.category || [])
                                    .slice(0, 1)
                                    .join(" · ") || "Receta"}
                                </h5>
                                <h3 className="Unbounded hover:text-[var(--prim-color)] transition-all duration-300 line-clamp-2 text-[13px] md:text-[14px]">
                                  {item.title}
                                </h3>
                                <p className="text-[11px] text-gray-500">
                                  {item.ingredients?.length || 0} ingredientes
                                </p>
                              </div>
                            </Link>

                            {/* ❤️ Botón de favoritos */}
                            <button
                              onClick={() => handleWishlist(item.id)}
                              className={`w-7 h-7 md:w-8 md:h-8 rounded-full border flex items-center justify-center transition cursor-pointer
                              ${
                                wishlist.includes(String(item.id))
                                  ? "bg-[var(--prim-color)] text-white border-[var(--prim-color)]"
                                  : "border-gray-300 text-[var(--prim-color)] hover:border-[var(--prim-color)]"
                              }`}
                              title={
                                isLoggedIn
                                  ? wishlist.includes(String(item.id))
                                    ? "Quitar de favoritos"
                                    : "Guardar en favoritos"
                                  : "Inicia sesión para guardar"
                              }
                            >
                              <i
                                className={`bi ${
                                  wishlist.includes(String(item.id))
                                    ? "bi-heart-fill"
                                    : "bi-heart"
                                } text-[13px] md:text-[15px] leading-none`}
                              />
                            </button>
                          </div>
                        ))}
                      </SwiperSlide>
                    )
                  )}
                </Swiper>
              ) : (
                <p className="text-gray-500 px-2 py-6">Sin recetas</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

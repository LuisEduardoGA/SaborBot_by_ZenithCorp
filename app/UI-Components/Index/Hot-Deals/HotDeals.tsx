"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import toast from "react-hot-toast";
import hotDealBanner from "@/public/hot-deals-img.png";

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

export default function HotDeals() {
  const [items, setItems] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // 🧠 Verifica login y carga favoritos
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

  // 🥘 Carga recetas
  useEffect(() => {
    let aborted = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/recipes?limit=12", { cache: "no-store" });
        if (!res.ok) throw new Error("No se pudieron cargar las recetas.");
        const data = (await res.json()) as ApiList;
        if (!aborted) setItems(data.items || []);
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

  // ❤️ Manejar favoritos
  const handleWishlist = async (recipe: Recipe) => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast("Inicia sesión para guardar tus recetas favoritas", {
        icon: "🔐",
        style: {
          border: "1px solid #e5e7eb",
          padding: "12px",
          background: "#fff",
        },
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

      if (!res.ok) throw new Error();

      if (isFavorite) {
        setWishlist((prev) => prev.filter((id) => id !== String(recipe.id)));
        toast("Receta eliminada de favoritos 💔");
      } else {
        setWishlist((prev) => [...prev, String(recipe.id)]);
        toast("Receta añadida a favoritos ❤️");
      }

      // 🔄 Actualiza globalmente
      window.dispatchEvent(new Event("storageUpdate"));
    } catch {
      toast.error("Error al actualizar favoritos");
    }
  };

  return (
    <div className="px-[8%] lg:px-[12%] py-10">
      {/* ---------- TÍTULO ---------- */}
      <div className="title my-10 w-full flex flex-col lg:flex-row justify-between items-start gap-5">
        <h2 className="Unbounded text-2xl sm:text-3xl md:text-4xl font-normal leading-tight">
          Tendencias del mes
        </h2>
      </div>

      {/* ---------- CONTENIDO PRINCIPAL ---------- */}
      <div className="flex flex-col lg:flex-row items-start gap-5">
        {/* Banner lateral */}
        <div className="w-full lg:w-1/3 p-10 rounded-2xl hot-deal-banner flex flex-col justify-center items-center text-center bg-[var(--prim-color)]">
          <Image
            src={hotDealBanner}
            alt="Recetas destacadas"
            className="w-3/4 h-auto"
          />
          <h2 className="text-3xl md:text-4xl text-white Merienda my-5">
            Sabores de temporada
          </h2>
          <p className="text-white font-semibold mb-3 text-sm md:text-base">
            Descubre ideas para la semana: antojitos, sopas, guisos y postres.
          </p>
          <Link
            href="/UI-Components/Shop"
            className="px-6 py-3 mt-auto text-base font-medium text-[var(--prim-color)] bg-[var(--prim-light)]
                       rounded-md hover:bg-[var(--prim-color)] hover:text-white cursor-pointer transition flex items-center justify-center gap-2 whitespace-nowrap"
          >
            Ver recetario <i className="bi bi-journal-text"></i>
          </Link>
        </div>

        {/* Slider */}
        <div className="w-full lg:w-2/3 overflow-hidden">
          {loading ? (
            <p className="text-gray-500">Cargando recetas…</p>
          ) : (
            <Swiper
              spaceBetween={20}
              slidesPerView={2}
              centeredSlides={false}
              loop
              autoplay={{ delay: 2500, disableOnInteraction: false }}
              modules={[Autoplay]}
              className="hot-deals-swiper"
              breakpoints={{
                1800: { slidesPerView: 2.8, spaceBetween: 30 },
                1360: { slidesPerView: 2.3, spaceBetween: 25 },
                1100: { slidesPerView: 2, spaceBetween: 20 },
                900: { slidesPerView: 1.6, spaceBetween: 18 },
                768: { slidesPerView: 1.3, spaceBetween: 16 },
                0: { slidesPerView: 1, spaceBetween: 12 },
              }}
            >
              {items.map((r) => (
                <SwiperSlide key={r.id}>
                  <div className="recipe-card mx-auto max-w-[380px] border border-gray-200 rounded-2xl bg-white shadow-sm hover:shadow-md transition hover:border-[var(--prim-color)] overflow-hidden flex flex-col h-full">
                    <div className="relative w-full aspect-[16/10] bg-neutral-100">
                      <Image
                        src={r.image || "/placeholder-recipe.jpg"}
                        alt={r.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                      <button
                        onClick={() => handleWishlist(r)}
                        className={`absolute top-2 right-2 w-10 h-10 rounded-full backdrop-blur text-[var(--prim-color)]
              flex items-center justify-center shadow-md border transition cursor-pointer
              ${
                wishlist.includes(String(r.id))
                  ? "bg-[var(--prim-color)] text-white"
                  : "bg-white/90 hover:bg-white"
              }`}
                        title={
                          wishlist.includes(String(r.id))
                            ? "Quitar de favoritos"
                            : "Guardar en favoritos"
                        }
                      >
                        <i
                          className={`bi ${
                            wishlist.includes(String(r.id))
                              ? "bi-heart-fill"
                              : "bi-heart"
                          } text-lg`}
                        />
                      </button>
                    </div>

                    <div className="p-4 flex flex-col flex-grow">
                      <h3 className="text-base font-semibold Unbounded leading-snug min-h-[3rem]">
                        {r.title}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {r.category?.length
                          ? r.category.slice(0, 2).join(" · ")
                          : "Sin categoría"}
                      </p>

                      <div className="mt-2 flex items-center gap-3 text-sm text-gray-600 mb-3">
                        <span className="inline-flex items-center gap-1">
                          <i className="bi bi-basket" />{" "}
                          {r.ingredients?.length || 0} ingredientes
                        </span>
                      </div>

                      <Link
                        href={{
                          pathname: "/UI-Components/Shop",
                          query: { id: r.id },
                        }}
                        className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--prim-light)]
                       px-4 py-2 text-base font-medium text-[var(--prim-color)] transition hover:bg-[var(--prim-color)] hover:text-white whitespace-nowrap"
                      >
                        Ver receta{" "}
                        <i className="bi bi-journal-arrow-right text-lg"></i>
                      </Link>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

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

export default function RecipesSlider() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let aborted = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/recipes?limit=20", { cache: "no-store" });
        if (!res.ok) throw new Error("No se pudieron cargar las recetas.");
        const data = (await res.json()) as ApiList;
        if (aborted) return;
        setRecipes(data.items || []);
      } catch (err) {
        console.error("Error al cargar recetas:", err);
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
      <div className="flex justify-between items-end mb-8 flex-wrap">
        <h2 className="text-4xl Unbounded mb-2 sm:mb-0">Explora recetas</h2>
        <Link
          href="/UI-Components/Shop"
          className="text-[var(--prim-color)] hover:underline text-lg"
        >
          Ver todas →
        </Link>
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando recetas…</p>
      ) : recipes.length ? (
        <Swiper
          modules={[Autoplay]}
          autoplay={{ delay: 2500, disableOnInteraction: false }}
          loop={true}
          speed={1200}
          spaceBetween={16} // 🔹 1rem exacto
          slidesPerView={6}
          breakpoints={{
            1600: { slidesPerView: 6, spaceBetween: 16 },
            1280: { slidesPerView: 5, spaceBetween: 14 },
            1024: { slidesPerView: 4, spaceBetween: 12 },
            820: { slidesPerView: 3.5, spaceBetween: 10 },
            640: { slidesPerView: 3, spaceBetween: 8 },
            430: { slidesPerView: 2.5, spaceBetween: 8 },
            375: { slidesPerView: 2, spaceBetween: 6 },
            0: { slidesPerView: 1.8, spaceBetween: 5 },
          }}
        >
          {recipes.map((r) => (
            <SwiperSlide key={r.id}>
              <Link
                href={`/UI-Components/Shop?id=${r.id}`}
                className="flex flex-col justify-center items-center text-center cursor-pointer"
              >
                <div className="relative w-[140px] h-[140px] md:w-[150px] md:h-[150px] lg:w-[170px] lg:h-[170px] bg-[#EAF8EE] hover:scale-105 transition-all duration-300 overflow-hidden recipe-shape">
                  <Image
                    src={r.image || "/placeholder-recipe.jpg"}
                    alt={r.title}
                    width={300}
                    height={300}
                    className="object-cover w-full h-full"
                    quality={95}
                    priority
                  />
                </div>
                <div className="mt-3 px-2 max-w-[160px]">
                  <h3 className="text-xs sm:text-sm md:text-base text-gray-600 Unbounded leading-tight hover:text-[var(--prim-color)] transition-all duration-300 line-clamp-2">
                    {r.title}
                  </h3>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <p className="text-gray-500">No hay recetas disponibles.</p>
      )}
    </div>
  );
}

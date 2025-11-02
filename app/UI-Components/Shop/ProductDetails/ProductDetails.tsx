"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";

export type Ingredient = { name: string; measure: string; detail?: string };
type Recipe = {
  id: string | number;
  title: string;
  image?: string;
  ingredients: Ingredient[];
  instructions: string;
  category: string[];
  tags?: string[];
};

type Props = { id?: string };

export default function ProductDetails({ id }: Props) {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [related, setRelated] = useState<Recipe[]>([]);
  const printRef = useRef<HTMLDivElement>(null);

  // ✅ Verifica sesión y favoritos
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    if (token) {
      fetch("/api/favoritos", { headers: { Authorization: `Bearer ${token}` } })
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

  // ❤️ Manejar favoritos
  const handleWishlist = async (r: Recipe) => {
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

    const isFavorite = wishlist.includes(String(r.id));
    const method = isFavorite ? "DELETE" : "POST";

    try {
      const res = await fetch("/api/favoritos", {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id_receta: r.id }),
      });

      if (!res.ok) throw new Error();

      if (isFavorite) {
        setWishlist((prev) => prev.filter((id) => id !== String(r.id)));
        toast("Receta eliminada de favoritos 💔");
      } else {
        setWishlist((prev) => [...prev, String(r.id)]);
        toast("Receta añadida a favoritos ❤️");
      }

      window.dispatchEvent(new Event("storageUpdate"));
    } catch {
      toast.error("Error al actualizar favoritos");
    }
  };

  // 🔎 Cargar receta y relacionadas
  useEffect(() => {
    let aborted = false;
    async function load() {
      try {
        if (!id) {
          setError("Falta el parámetro id");
          setLoading(false);
          return;
        }

        setLoading(true);
        setError(null);

        const res = await fetch(`/api/recipes/${id}`, { cache: "no-store" });
        if (!res.ok) throw new Error("No se pudo cargar la receta");
        const data = (await res.json()) as Recipe;
        if (aborted) return;
        setRecipe(data);

        // Cargar relacionadas
        const cats = data.category ?? [];
        const tags = data.tags ?? [];
        const qs = new URLSearchParams();
        cats.forEach((c) => qs.append("categoria", c));
        tags.forEach((t) => qs.append("tag", t));
        qs.set("limit", "15");

        const rRes = await fetch(`/api/recipes?${qs.toString()}`, {
          cache: "no-store",
        });
        if (rRes.ok) {
          const result = await rRes.json();
          const rel: Recipe[] = (result.items || []).filter(
            (r: Recipe) => String(r.id) !== String(id)
          );
          setRelated(rel.slice(0, 6));
        }
      } catch (e: any) {
        if (!aborted) setError(e?.message ?? "Error desconocido");
      } finally {
        if (!aborted) setLoading(false);
      }
    }
    load();
    return () => {
      aborted = true;
    };
  }, [id]);

  // 🧾 Procesar texto
  const rawLines = (recipe?.instructions ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const stepLines = rawLines.filter((l) => /^\d+\./.test(l));
  const extraLines = rawLines.filter((l) => /^[👥⏰⭐🥄🤖]/.test(l));

  // 📋 Copiar solo imagen, ingredientes y preparación
  const handleCopy = async () => {
    if (!recipe) return;

    const textParts = [
      `🍽️ ${recipe.title}`,
      recipe.image ? `[Imagen: ${recipe.image}]` : "",
      "\n🧺 Ingredientes:",
      ...recipe.ingredients.map(
        (i) =>
          `• ${i.name}${i.measure ? ` — ${i.measure}` : ""}${
            i.detail ? ` (${i.detail})` : ""
          }`
      ),
      "\n👩‍🍳 Preparación:",
      ...stepLines.map((s) => `- ${s.replace(/^\d+\.\s*/, "")}`),
    ];

    const text = textParts.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Receta copiada al portapapeles ✅");
    } catch {
      toast.error("No se pudo copiar la receta");
    }
  };

  // 🖨️ Imprimir solo la sección del detalle con imagen única
  const handlePrint = () => {
    if (!recipe) return;

    // Convertir a URL absoluta si la imagen no es http
    const absoluteImageURL = recipe.image?.startsWith("http")
      ? recipe.image
      : `${window.location.origin}${
          recipe.image?.startsWith("/") ? recipe.image : `/${recipe.image}`
        }`;

    const imageHTML = absoluteImageURL
      ? `<img src="${absoluteImageURL}" alt="${recipe.title}" />`
      : "";

    const ingredientsHTML = `
    <h2>🧺 Ingredientes</h2>
    <ul>
      ${recipe.ingredients
        .map(
          (i) =>
            `<li><strong>${i.name}</strong>${
              i.measure ? ` — ${i.measure}` : ""
            }${i.detail ? ` (${i.detail})` : ""}</li>`
        )
        .join("")}
    </ul>`;

    const stepsHTML = `
    <h2>👩‍🍳 Preparación</h2>
    <ol>
      ${recipe.instructions
        .split("\n")
        .filter((l) => l.trim() !== "")
        .map((line) => `<li>${line.trim()}</li>`)
        .join("")}
    </ol>`;

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (printWindow) {
      printWindow.document.write(`
      <html>
        <head>
          <title>${recipe.title} — SaborBot</title>
          <style>
            body {
              font-family: 'Segoe UI', sans-serif;
              margin: 40px;
              line-height: 1.6;
              color: #222;
            }
            h1 {
              color: #16a34a;
              font-size: 2rem;
              text-align: center;
              margin-bottom: 20px;
              font-family: 'Unbounded', sans-serif;
            }
            h2 {
              color: #15803d;
              margin-top: 25px;
            }
            ul, ol {
              margin-left: 20px;
            }
            img {
              display: block;
              margin: 0 auto 25px auto;
              max-width: 90%;
              border-radius: 12px;
            }
            li {
              margin-bottom: 6px;
            }
            footer {
              text-align: center;
              margin-top: 40px;
              font-size: 12px;
              color: #777;
            }
          </style>
        </head>
        <body>
          <h1>${recipe.title}</h1>
          ${imageHTML}
          ${ingredientsHTML}
          ${stepsHTML}
          <footer>
            <hr/>
            <p>SaborBot — ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</p>
          </footer>
        </body>
      </html>
    `);
      printWindow.document.close();

      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
    }
  };

  if (!id) return <main className="p-10">Falta id</main>;
  if (loading)
    return <main className="p-10 text-gray-500">Cargando receta…</main>;
  if (error || !recipe)
    return (
      <main className="p-10">
        <p className="text-red-500">No se encontró la receta.</p>
        <Link href="/UI-Components/Shop" className="underline">
          ← Volver al recetario
        </Link>
      </main>
    );

  return (
    <main className="px-[8%] lg:px-[12%] py-10">
      {/* Imagen + Info */}
      <div
        className="flex flex-col lg:flex-row justify-between gap-6"
        ref={printRef}
      >
        <div className="flex justify-center lg:w-[45%] border border-gray-300 rounded-2xl p-4 bg-white">
          <div className="relative w-full aspect-video overflow-hidden rounded-xl bg-neutral-100">
            <Image
              src={recipe.image || "/placeholder-recipe.jpg"}
              alt={recipe.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
            <button
              onClick={() => handleWishlist(recipe)}
              className={`absolute top-4 right-4 w-9 h-9 cursor-pointer rounded-full flex items-center justify-center border shadow transition
                ${
                  wishlist.includes(String(recipe.id))
                    ? "bg-[var(--prim-color)] text-white border-[var(--prim-color)]"
                    : "bg-white/90 text-[var(--prim-color)] hover:bg-white"
                }`}
              title="Guardar en favoritos"
            >
              <i
                className={`bi ${
                  wishlist.includes(String(recipe.id))
                    ? "bi-heart-fill"
                    : "bi-heart"
                } text-[15px]`}
              />
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:w-[50%]">
          <h1 className="Unbounded text-3xl mb-3">{recipe.title}</h1>

          {/* Categorías y Tags */}
          <div className="mt-3 flex flex-wrap gap-2">
            {(recipe.category || []).map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-[var(--prim-light)] text-[var(--prim-color)]"
              >
                <i className="bi bi-tag" />
                {c}
              </span>
            ))}
            {(recipe.tags || []).map((t) => (
              <span
                key={`t-${t}`}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-neutral-100"
              >
                <i className="bi bi-hash" />
                {t}
              </span>
            ))}
          </div>

          {/* Acciones */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border hover:bg-neutral-50 cursor-pointer"
            >
              <i className="bi bi-clipboard-check" /> Copiar receta
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border hover:bg-neutral-50 cursor-pointer"
            >
              <i className="bi bi-printer" /> Imprimir
            </button>
            <button
              onClick={() => handleWishlist(recipe)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border hover:bg-neutral-50 cursor-pointer"
            >
              <i
                className={`bi ${
                  wishlist.includes(String(recipe.id))
                    ? "bi-heart-fill text-[var(--prim-color)]"
                    : "bi-heart"
                }`}
              />
              Favorito
            </button>
          </div>
        </div>
      </div>

      {/* Ingredientes y preparación */}
      <section
        className="border border-gray-300 mt-10 rounded-lg p-5 bg-white"
        ref={printRef}
      >
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="Unbounded text-xl mb-3 flex items-center gap-2">
              <i className="bi bi-basket" /> Ingredientes
            </h2>
            <ul className="list-disc pl-6 space-y-1">
              {recipe.ingredients?.map((i, idx) => (
                <li key={idx}>
                  <span className="font-medium">{i.name}</span>
                  {i.measure ? ` — ${i.measure}` : ""}
                  {i.detail ? ` (${i.detail})` : ""}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="Unbounded text-xl mb-3 flex items-center gap-2">
              <i className="bi bi-journal-text" /> Preparación
            </h2>
            <ol className="list-decimal pl-6 space-y-2 leading-relaxed">
              {stepLines.map((s, idx) => (
                <li key={idx}>{s.replace(/^\d+\.\s*/, "")}</li>
              ))}
            </ol>
            {extraLines.length > 0 && (
              <div className="mt-4 space-y-2">
                {extraLines.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recetas relacionadas */}
      {related.length > 0 && (
        <section className="mt-10">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <i className="bi bi-stars" /> Recetas relacionadas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {related.map((r) => (
              <div
                key={r.id}
                className="relative border border-gray-300 rounded-lg p-3 hover:shadow-md transition group"
              >
                <Link href={`/UI-Components/Shop?id=${r.id}`} className="block">
                  <div className="relative w-full aspect-video overflow-hidden rounded-md bg-neutral-100">
                    <Image
                      src={r.image || "/placeholder-recipe.jpg"}
                      alt={r.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleWishlist(r);
                      }}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition
                        ${
                          wishlist.includes(String(r.id))
                            ? "bg-[var(--prim-color)] text-white border-[var(--prim-color)]"
                            : "bg-white/90 text-[var(--prim-color)] hover:bg-white"
                        }`}
                      title="Guardar en favoritos"
                    >
                      <i
                        className={`bi ${
                          wishlist.includes(String(r.id))
                            ? "bi-heart-fill"
                            : "bi-heart"
                        } text-[13px]`}
                      />
                    </button>
                  </div>
                  <h4 className="mt-3 font-semibold">{r.title}</h4>
                  <p className="text-sm text-neutral-500">
                    {(r.category || []).slice(0, 2).join(" · ") ||
                      "Sin categoría"}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Volver */}
      <div className="mt-8">
        <Link
          href="/UI-Components/Shop"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md border hover:bg-neutral-50"
        >
          <i className="bi bi-arrow-left" /> Volver al recetario
        </Link>
      </div>
    </main>
  );
}

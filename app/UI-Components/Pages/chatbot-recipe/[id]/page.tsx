"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useParams } from "next/navigation";

type ChatbotRecipe = {
  id_receta_chatbot: number;
  nombre: string;
  ingredientes: string[];
  instrucciones: string;
  descripcion_visual: string | null;
  categoria: string | null;
  tiempo_preparacion: string | null;
  porciones: string | null;
  fecha_creacion: string;
  imagen_base64?: string | null;
};

export default function ChatbotRecipeDetail() {
  const params = useParams();
  const id = params?.id as string;
  
  const [recipe, setRecipe] = useState<ChatbotRecipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Verificar sesión
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  // Cargar receta
  useEffect(() => {
    async function loadRecipe() {
      try {
        if (!id) {
          setError("ID de receta no proporcionado");
          setLoading(false);
          return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
          setError("Debes iniciar sesión para ver esta receta");
          setLoading(false);
          return;
        }

        setLoading(true);
        setError(null);

        const res = await fetch(`/api/chatbot/recipe/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error("No se pudo cargar la receta");
        }

        const data = await res.json();
        setRecipe(data);

        // Verificar si está en favoritos
        const favRes = await fetch("/api/favoritos/all", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (favRes.ok) {
          const favoritos = await favRes.json();
          const esFavorita = favoritos.some(
            (fav: any) => fav.tipo === "chatbot" && fav.id_receta_chatbot === parseInt(id)
          );
          setIsFavorite(esFavorita);
        }
      } catch (e: any) {
        setError(e?.message ?? "Error desconocido");
      } finally {
        setLoading(false);
      }
    }

    loadRecipe();
  }, [id]);

  // Manejar favoritos
  const handleFavorite = async () => {
    const token = localStorage.getItem("token");
    if (!token || !recipe) return;

    try {
      if (isFavorite) {
        // Eliminar de favoritos
        const res = await fetch(`/api/chatbot/recipe/${id}/favorite`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error();
        setIsFavorite(false);
        toast.success("Receta eliminada de favoritos 💔");
      } else {
        // Ya no se puede agregar desde aquí porque necesitamos crear la receta primero
        toast.error("Esta receta ya está en tus favoritos");
      }
    } catch {
      toast.error("Error al actualizar favoritos");
    }
  };

  // Copiar receta
  const handleCopy = async () => {
    if (!recipe) return;

    const textParts = [
      `🍽️ ${recipe.nombre}`,
      recipe.categoria ? `📂 Categoría: ${recipe.categoria}` : "",
      recipe.tiempo_preparacion ? `⏰ ${recipe.tiempo_preparacion}` : "",
      recipe.porciones ? `👥 ${recipe.porciones}` : "",
      "\n🧺 Ingredientes:",
      ...recipe.ingredientes.map((i) => `• ${i}`),
      "\n👩‍🍳 Preparación:",
      recipe.instrucciones,
    ];

    const text = textParts.filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Receta copiada al portapapeles ✅");
    } catch {
      toast.error("No se pudo copiar la receta");
    }
  };

  // Imprimir receta
  const handlePrint = () => {
    if (!recipe) return;

    const imageHTML = recipe.imagen_base64
      ? `<img src="data:image/png;base64,${recipe.imagen_base64}" alt="${recipe.nombre}" />`
      : "";

    const ingredientsHTML = `
      <h2>🧺 Ingredientes</h2>
      <ul>
        ${recipe.ingredientes.map((i) => `<li>${i}</li>`).join("")}
      </ul>`;

    const stepsHTML = `
      <h2>👩‍🍳 Preparación</h2>
      <div style="white-space: pre-wrap;">${recipe.instrucciones}</div>`;

    const extraHTML = `
      ${recipe.tiempo_preparacion ? `<p><strong>⏰ Tiempo:</strong> ${recipe.tiempo_preparacion}</p>` : ""}
      ${recipe.porciones ? `<p><strong>👥 Porciones:</strong> ${recipe.porciones}</p>` : ""}
    `;

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${recipe.nombre} — SaborBot</title>
            <style>
              body {
                font-family: 'Segoe UI', sans-serif;
                margin: 40px;
                line-height: 1.6;
                color: #222;
              }
              h1 {
                color: #7c3aed;
                font-size: 2rem;
                text-align: center;
                margin-bottom: 10px;
              }
              .chatbot-badge {
                text-align: center;
                color: #7c3aed;
                font-size: 0.9rem;
                margin-bottom: 20px;
              }
              h2 {
                color: #6d28d9;
                margin-top: 25px;
              }
              ul {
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
            <h1>${recipe.nombre}</h1>
            <div class="chatbot-badge">🤖 Receta generada por ChatBot</div>
            ${imageHTML}
            ${extraHTML}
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

  if (loading) {
    return (
      <main className="px-[8%] lg:px-[12%] py-10">
        <p className="text-gray-500">Cargando receta...</p>
      </main>
    );
  }

  if (error || !recipe) {
    return (
      <main className="px-[8%] lg:px-[12%] py-10">
        <p className="text-red-500">{error || "No se encontró la receta."}</p>
        <Link href="/UI-Components/Pages/wishlist" className="underline mt-4 inline-block">
          ← Volver a favoritos
        </Link>
      </main>
    );
  }

  // Procesar instrucciones
  const instructionLines = recipe.instrucciones
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const stepLines = instructionLines.filter((l) => /^\d+\./.test(l));
  const normalLines = instructionLines.filter((l) => !/^\d+\./.test(l));

  return (
    <>
      {/* Breadcrumb */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5">
        <nav className="flex items-center text-sm gap-2">
          <Link href="/" className="hover:underline">
            Inicio
          </Link>
          <span>/</span>
          <Link href="/UI-Components/Pages/wishlist" className="hover:underline">
            Favoritos
          </Link>
          <span>/</span>
          <span className="text-[var(--prim-color)]">{recipe.nombre}</span>
        </nav>
      </div>

      <main className="px-[8%] lg:px-[12%] py-10">
        {/* Imagen + Info */}
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="flex justify-center lg:w-[45%] border border-gray-300 rounded-2xl p-4 bg-white">
            <div className="relative w-full aspect-video overflow-hidden rounded-xl bg-neutral-100">
              {recipe.imagen_base64 ? (
                <Image
                  src={`data:image/png;base64,${recipe.imagen_base64}`}
                  alt={recipe.nombre}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <i className="bi bi-image text-6xl mb-2"></i>
                    <p>Sin imagen</p>
                  </div>
                </div>
              )}
              
              {isLoggedIn && (
                <button
                  onClick={handleFavorite}
                  className={`absolute top-4 right-4 w-9 h-9 cursor-pointer rounded-full flex items-center justify-center border shadow transition
                    ${
                      isFavorite
                        ? "bg-red-500 text-white border-red-500"
                        : "bg-white/90 text-red-500 hover:bg-white"
                    }`}
                  title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
                >
                  <i className={`bi ${isFavorite ? "bi-heart-fill" : "bi-heart"} text-[15px]`} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:w-[50%]">
            <div className="flex items-center gap-3 mb-3">
              <h1 className="Unbounded text-3xl">{recipe.nombre}</h1>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-purple-100 text-purple-700">
                <i className="bi bi-robot"></i>
                ChatBot
              </span>
            </div>

            {/* Metadata */}
            <div className="flex flex-wrap gap-3 mb-4">
              {recipe.categoria && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-[var(--prim-light)] text-[var(--prim-color)]">
                  <i className="bi bi-tag" />
                  {recipe.categoria}
                </span>
              )}
              {recipe.tiempo_preparacion && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-neutral-100">
                  <i className="bi bi-clock" />
                  {recipe.tiempo_preparacion}
                </span>
              )}
              {recipe.porciones && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-neutral-100">
                  <i className="bi bi-people" />
                  {recipe.porciones}
                </span>
              )}
            </div>

            {/* Descripción visual si existe */}
            {recipe.descripcion_visual && (
              <div className="mb-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <p className="text-sm text-purple-900">
                  <i className="bi bi-eye mr-2"></i>
                  {recipe.descripcion_visual}
                </p>
              </div>
            )}

            {/* Botones de acción */}
            <div className="flex flex-wrap gap-3 mt-4">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
              >
                <i className="bi bi-clipboard"></i>
                Copiar receta
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
              >
                <i className="bi bi-printer"></i>
                Imprimir
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-4">
              <i className="bi bi-calendar3 mr-1"></i>
              Guardada el {new Date(recipe.fecha_creacion).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Ingredientes y Preparación */}
        <div className="mt-10 grid lg:grid-cols-2 gap-8">
          {/* Ingredientes */}
          <div className="border border-gray-300 rounded-2xl p-6 bg-white">
            <h2 className="Unbounded text-2xl mb-4 flex items-center gap-2">
              <i className="bi bi-basket text-[var(--prim-color)]"></i>
              Ingredientes
            </h2>
            <ul className="space-y-2">
              {recipe.ingredientes.map((ingredient, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-gray-700"
                >
                  <span className="text-[var(--prim-color)] mt-1">•</span>
                  <span>{ingredient}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Preparación */}
          <div className="border border-gray-300 rounded-2xl p-6 bg-white">
            <h2 className="Unbounded text-2xl mb-4 flex items-center gap-2">
              <i className="bi bi-list-ol text-[var(--prim-color)]"></i>
              Preparación
            </h2>
            
            {stepLines.length > 0 ? (
              <ol className="space-y-3 list-decimal list-inside">
                {stepLines.map((step, idx) => (
                  <li key={idx} className="text-gray-700">
                    {step.replace(/^\d+\.\s*/, "")}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="text-gray-700 whitespace-pre-wrap">
                {recipe.instrucciones}
              </div>
            )}

            {normalLines.length > 0 && stepLines.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                {normalLines.map((line, idx) => (
                  <p key={idx} className="text-sm text-gray-600 mb-2">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Botón volver */}
        <div className="mt-10 text-center">
          <Link
            href="/UI-Components/Pages/wishlist"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--prim-color)] text-white rounded-full hover:opacity-90 transition"
          >
            <i className="bi bi-arrow-left"></i>
            Volver a mis favoritos
          </Link>
        </div>
      </main>
    </>
  );
}

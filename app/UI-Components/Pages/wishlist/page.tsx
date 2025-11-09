"use client";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";

type SavedRecipe = {
  Id: string;
  title: string;
  image: string;
  tipo: "json" | "chatbot"; // Tipo de receta
  ingredientes?: string[]; // Para recetas del chatbot
  instrucciones?: string; // Para recetas del chatbot
};

export default function Wishlist() {
  const [saved, setSaved] = useState<SavedRecipe[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  // 🧠 Detectar sesión y cargar favoritos desde la base de datos
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    if (!token) {
      setLoading(false);
      return;
    }

    // Cargar favoritos del usuario autenticado
    (async () => {
      try {
        const res = await fetch("/api/favoritos/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Error al cargar favoritos");

        const data = await res.json();

        // Mapear las recetas a formato unificado
        const recetas = data.map((fav: any) => {
          if (fav.tipo === "json") {
            // Receta del JSON
            return {
              Id: fav.id_receta,
              title: fav.nombre,
              image: fav.imagen,
              tipo: "json" as const,
            };
          } else {
            // Receta del chatbot
            return {
              Id: `chatbot-${fav.id_receta_chatbot}`,
              title: fav.nombre,
              image: fav.imagen_base64 
                ? `data:image/png;base64,${fav.imagen_base64}`
                : "/images/recipe-placeholder.png", // Placeholder si no hay imagen
              tipo: "chatbot" as const,
              ingredientes: fav.ingredientes,
              instrucciones: fav.instrucciones,
            };
          }
        });

        setSaved(recetas);
      } catch (error) {
        console.error(error);
        toast.error("Error al cargar favoritos");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // 🗑️ Quitar una receta de favoritos
  const handleRemove = async (id: string, tipo: "json" | "chatbot") => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      if (tipo === "json") {
        // Eliminar receta JSON
        const res = await fetch("/api/favoritos", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id_receta: id }),
        });

        if (!res.ok) throw new Error();
      } else {
        // Eliminar receta del chatbot
        const chatbotId = id.replace("chatbot-", "");
        const res = await fetch(`/api/chatbot/recipe/${chatbotId}/favorite`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error();
      }

      setSaved((prev) => prev.filter((r) => r.Id !== id));
      toast.success("Receta eliminada de guardadas 💔");
      window.dispatchEvent(new Event("storageUpdate"));
    } catch {
      toast.error("No se pudo eliminar el favorito");
    }
  };

  // 🧩 Enlace a detalle
  const recipeHref = (id: string, tipo: "json" | "chatbot") => {
    if (tipo === "chatbot") {
      const chatbotId = id.replace("chatbot-", "");
      return `/UI-Components/Pages/chatbot-recipe/${chatbotId}`;
    }
    return {
      pathname: "/UI-Components/Shop",
      query: { id },
    };
  };

  // 💡 Renderizado principal
  return (
    <>
      {/* Encabezado */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5">
        <div className="flex justify-between items-center">
          <h1 className="Unbounded text-2xl">Recetas guardadas</h1>
          <nav className="flex items-center text-sm">
            <Link href="/" className="Unbounded hover:underline text-lg">
              Inicio
            </Link>
            <span className="mx-2 text-lg">/</span>
            <span className="Unbounded text-[var(--prim-color)] text-lg">
              Guardadas
            </span>
          </nav>
        </div>
      </div>

      <div className="px-[8%] lg:px-[12%] py-10">
        {/* 🔐 Si no hay sesión */}
        {!isLoggedIn ? (
          <div className="rounded border border-dashed border-gray-300 p-6 bg-white text-center">
            <p className="text-lg bg-yellow-100 text-yellow-900 px-5 py-2 rounded inline-block">
              Inicia sesión para ver tus recetas guardadas.
            </p>
            <div className="mt-4">
              <Link
                href="/UI-Components/Pages/account"
                className="inline-flex items-center gap-2 bg-[var(--prim-color)] text-white px-4 py-2 rounded hover:opacity-90"
              >
                Ir a iniciar sesión <i className="bi bi-box-arrow-in-right" />
              </Link>
            </div>
          </div>
        ) : loading ? (
          <p className="text-gray-500">Cargando tus recetas...</p>
        ) : saved.length === 0 ? (
          // Estado vacío autenticado
          <div className="rounded border border-dashed border-gray-300 p-6 bg-white text-center">
            <p className="text-lg bg-yellow-100 text-yellow-900 px-5 py-2 rounded inline-block">
              Aún no tienes recetas guardadas.
            </p>
            <div className="mt-4">
              <Link
                href="/UI-Components/Shop"
                className="inline-flex items-center gap-2 bg-[var(--prim-color)] text-white px-4 py-2 rounded hover:opacity-90"
              >
                Explorar recetas <i className="bi bi-search" />
              </Link>
            </div>
          </div>
        ) : (
          // 🧾 Tabla de recetas guardadas
          <div className="overflow-x-auto">
            <p className="text-sm text-gray-600 mb-4">
              {saved.length} {saved.length === 1 ? "receta" : "recetas"}
            </p>

            {/* Tabla desktop */}
            <table className="min-w-full border border-gray-300 rounded hidden md:table">
              <thead className="bg-[var(--prim-light)]">
                <tr>
                  <th className="py-3 px-4 Unbounded border-r border-gray-300 font-normal text-left w-2/3">
                    Receta
                  </th>
                  <th className="py-3 px-4 Unbounded border-r border-gray-300 font-normal text-left w-1/6">
                    Acciones
                  </th>
                  <th className="py-3 px-4 Unbounded text-left w-1/6">
                    Quitar
                  </th>
                </tr>
              </thead>
              <tbody>
                {saved.map((item) => (
                  <tr
                    key={item.Id}
                    className="border-b border-gray-300 hover:bg-gray-50 transition"
                  >
                    <td className="py-4 px-4 flex items-center gap-5 border-r border-gray-300">
                      <div className="w-[160px] h-[100px] overflow-hidden rounded-xl shadow-sm bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        {item.image && item.image !== "/images/recipe-placeholder.png" ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <i className="bi bi-image text-3xl text-gray-400 mb-1 block"></i>
                            <p className="text-sm font-medium text-gray-500 Unbounded">
                              Sin imagen
                            </p>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold Unbounded text-xl text-gray-800 flex items-center gap-2">
                          {item.title}
                          {item.tipo === "chatbot" && (
                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                              🤖 ChatBot
                            </span>
                          )}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4 border-r border-gray-300">
                      <Link
                        href={recipeHref(item.Id, item.tipo)}
                        className="inline-flex items-center gap-2 px-5 py-2 my-2 text-base font-semibold text-white bg-[var(--prim-color)] rounded-full shadow-sm hover:shadow-md hover:opacity-90 transition"
                      >
                        Consultar <i className="bi bi-journal-text text-sm" />
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleRemove(item.Id, item.tipo)}
                        className="inline-flex items-center gap-2 text-red-600 hover:text-white hover:bg-red-500 border border-red-500 font-medium rounded-full px-4 py-2 transition-all duration-200 shadow-sm"
                      >
                        <i className="bi bi-trash3"></i> Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Vista móvil */}
            <div className="md:hidden space-y-5">
              {saved.map((item) => (
                <div
                  key={item.Id}
                  className="border border-gray-300 rounded-lg bg-white shadow-sm p-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-full h-[160px] overflow-hidden rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      {item.image && item.image !== "/images/recipe-placeholder.png" ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center">
                          <i className="bi bi-image text-4xl text-gray-400 mb-2 block"></i>
                          <p className="text-base font-medium text-gray-500 Unbounded">
                            Sin imagen
                          </p>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold Unbounded text-lg text-gray-800">
                        {item.title}
                      </p>
                      {item.tipo === "chatbot" && (
                        <span className="inline-block text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full mt-1">
                          🤖 ChatBot
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-4">
                    <Link
                      href={recipeHref(item.Id, item.tipo)}
                      className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-white bg-[var(--prim-color)] rounded-full hover:opacity-90 transition text-sm"
                    >
                      Ver receta <i className="bi bi-journal-text" />
                    </Link>
                    <button
                      onClick={() => handleRemove(item.Id, item.tipo)}
                      className="inline-flex items-center gap-2 text-red-600 hover:text-white hover:bg-red-500 border border-red-500 font-medium rounded-full px-3 py-1.5 transition-all duration-200 text-sm"
                    >
                      <i className="bi bi-trash3"></i> Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

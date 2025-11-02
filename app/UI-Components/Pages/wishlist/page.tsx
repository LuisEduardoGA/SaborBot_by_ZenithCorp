"use client";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import recipes from "../../../../data/recetas.json"; // ✅ JSON local de recetas

type SavedRecipe = {
  Id: string;
  title: string;
  image: string;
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
        const res = await fetch("/api/favoritos", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Error al cargar favoritos");

        const data = await res.json();

        // Buscar detalles desde el JSON local
        const recetas = data.map((fav: { id_receta: string }) => {
          const receta = recipes.find(
            (r: any) => String(r.Id) === String(fav.id_receta)
          );
          if (receta) {
            return {
              Id: receta.Id,
              title: receta.Nombre_de_la_receta,
              image: `/recetas/${receta.imagen}`,
            };
          } else {
            return {
              Id: fav.id_receta,
              title: "Receta no encontrada",
              image: "/placeholder-recipe.jpg",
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
  const handleRemove = async (id: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("/api/favoritos", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id_receta: id }),
      });

      if (!res.ok) throw new Error();
      setSaved((prev) => prev.filter((r) => r.Id !== id));
      toast.success("Receta eliminada de guardadas 💔");
      window.dispatchEvent(new Event("storageUpdate"));
    } catch {
      toast.error("No se pudo eliminar el favorito");
    }
  };

  // 🧩 Enlace a detalle
  const recipeHref = (id: string) => ({
    pathname: "/UI-Components/Shop",
    query: { id },
  });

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
                      <div className="w-[160px] h-[100px] overflow-hidden rounded-xl shadow-sm">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-semibold Unbounded text-xl text-gray-800">
                          {item.title}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4 border-r border-gray-300">
                      <Link
                        href={recipeHref(item.Id)}
                        className="inline-flex items-center gap-2 px-5 py-2 my-2 text-base font-semibold text-white bg-[var(--prim-color)] rounded-full shadow-sm hover:shadow-md hover:opacity-90 transition"
                      >
                        Consultar <i className="bi bi-journal-text text-sm" />
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleRemove(item.Id)}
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
                    <div className="w-full h-[160px] overflow-hidden rounded-lg">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-semibold Unbounded text-lg text-gray-800">
                      {item.title}
                    </p>
                  </div>

                  <div className="flex justify-between items-center mt-4">
                    <Link
                      href={recipeHref(item.Id)}
                      className="inline-flex items-center gap-2 px-4 py-2 font-semibold text-white bg-[var(--prim-color)] rounded-full hover:opacity-90 transition text-sm"
                    >
                      Ver receta <i className="bi bi-journal-text" />
                    </Link>
                    <button
                      onClick={() => handleRemove(item.Id)}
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

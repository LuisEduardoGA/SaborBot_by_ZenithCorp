"use client";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";

type DetalleMenu = {
  id_detalle_menu: number;
  id_receta: string;
  dia_semana: string;
  comida: string;
  categoria: string | null;
};

type MenuSemanal = {
  id_menu_semanal: number;
  nombre: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  fecha_creacion: string;
  detalle: DetalleMenu[];
};

export default function WeeklyMenu() {
  const [menus, setMenus] = useState<MenuSemanal[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Cargar menús semanales
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    if (!token) {
      setLoading(false);
      return;
    }

    loadMenus();
  }, []);

  const loadMenus = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("/api/weekly-menu", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setMenus(data.menus);
    } catch (error) {
      console.error("Error cargando menús:", error);
      toast.error("Error al cargar los menús semanales");
    } finally {
      setLoading(false);
    }
  };

  // Crear nuevo menú semanal
  const handleCreateMenu = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Validar que tenga al menos 3 recetas favoritas
    try {
      const resCount = await fetch("/api/favoritos/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (resCount.ok) {
        const dataCount = await resCount.json();
        // El endpoint devuelve directamente el array de favoritos
        const totalFavoritas = Array.isArray(dataCount) ? dataCount.length : 0;
        
        if (totalFavoritas < 3) {
          toast.error("Necesitas al menos 3 recetas favoritas para crear un menú semanal 📋", {
            duration: 4000,
          });
          return;
        }
      }
    } catch (error) {
      console.error("Error verificando favoritos:", error);
    }

    setCreating(true);
    
    try {
      const res = await fetch("/api/weekly-menu", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error al crear menú");
      }

      toast.success("¡Menú semanal creado con éxito! 📅", {
        duration: 3000,
        icon: "✅",
      });

      // Recargar menús
      loadMenus();
    } catch (error: any) {
      console.error("Error creando menú:", error);
      toast.error(error.message || "No se pudo crear el menú semanal", {
        duration: 4000,
      });
    } finally {
      setCreating(false);
    }
  };

  // Eliminar menú semanal
  const handleDeleteMenu = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar este menú semanal?")) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/weekly-menu/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error();

      toast.success("Menú eliminado correctamente 🗑️", {
        duration: 3000,
      });

      // Recargar menús
      loadMenus();
    } catch (error) {
      console.error("Error eliminando menú:", error);
      toast.error("No se pudo eliminar el menú");
    }
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <>
      {/* Encabezado */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5">
        <div className="flex justify-between items-center">
          <h1 className="Unbounded text-2xl">Menús Semanales</h1>
          <nav className="flex items-center text-sm">
            <Link href="/" className="Unbounded hover:underline text-lg">
              Inicio
            </Link>
            <span className="mx-2 text-lg">/</span>
            <span className="Unbounded text-[var(--prim-color)] text-lg">
              Menús Semanales
            </span>
          </nav>
        </div>
      </div>

      <div className="px-[8%] lg:px-[12%] py-10">
        {/* Si no hay sesión */}
        {!isLoggedIn ? (
          <div className="rounded border border-dashed border-gray-300 p-6 bg-white text-center">
            <p className="text-lg bg-yellow-100 text-yellow-900 px-5 py-2 rounded inline-block">
              Inicia sesión para crear tus menús semanales.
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
          <p className="text-gray-500">Cargando menús...</p>
        ) : (
          <>
            {/* Botón para crear nuevo menú */}
            <div className="mb-6">
              <button
                onClick={handleCreateMenu}
                disabled={creating}
                className="inline-flex items-center gap-2 bg-[var(--prim-color)] text-white px-6 py-3 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                <i className="bi bi-plus-circle text-xl" />
                {creating ? "Creando menú..." : "Crear Nuevo Menú Semanal"}
              </button>
              <p className="text-sm text-gray-600 mt-2">
                Se generará un menú con 3 comidas diarias usando tus recetas favoritas
              </p>
            </div>

            {menus.length === 0 ? (
              <div className="rounded border border-dashed border-gray-300 p-6 bg-white text-center">
                <p className="text-lg bg-yellow-100 text-yellow-900 px-5 py-2 rounded inline-block">
                  Aún no tienes menús semanales creados.
                </p>
                <div className="mt-4">
                  <p className="text-gray-600">
                    Crea tu primer menú semanal usando el botón de arriba
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menus.map((menu) => (
                  <div
                    key={menu.id_menu_semanal}
                    className="border border-gray-300 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                  >
                    {/* Header del card */}
                    <div className="bg-[var(--prim-light)] p-4 border-b border-gray-300">
                      <h3 className="font-semibold Unbounded text-lg text-gray-800 flex items-center gap-2">
                        <i className="bi bi-calendar-week text-[var(--prim-color)]" />
                        {menu.nombre}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {menu.detalle.length} comidas planeadas
                      </p>
                    </div>

                    {/* Body del card */}
                    <div className="p-4">
                      <div className="text-sm text-gray-700 space-y-2">
                        <p className="flex items-center gap-2">
                          <i className="bi bi-egg-fried text-orange-500" />
                          <span className="font-medium">Desayunos:</span>
                          <span>7 planeados</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <i className="bi bi-cup-hot text-red-500" />
                          <span className="font-medium">Comidas:</span>
                          <span>7 planeadas</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <i className="bi bi-moon-stars text-blue-500" />
                          <span className="font-medium">Cenas:</span>
                          <span>7 planeadas</span>
                        </p>
                      </div>
                    </div>

                    {/* Footer del card */}
                    <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center gap-2">
                      <Link
                        href={`/UI-Components/Pages/weekly-menu/${menu.id_menu_semanal}`}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-[var(--prim-color)] text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-semibold"
                      >
                        <i className="bi bi-eye" />
                        Ver Detalle
                      </Link>
                      <button
                        onClick={() => handleDeleteMenu(menu.id_menu_semanal)}
                        className="inline-flex items-center gap-2 text-red-600 hover:text-white hover:bg-red-500 border border-red-500 font-medium rounded-lg px-4 py-2 transition-all duration-200 text-sm"
                        title="Eliminar menú"
                      >
                        <i className="bi bi-trash3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

"use client";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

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
  detalle: DetalleMenu[];
};

type RecetaInfo = {
  id: string;
  title: string;
  image?: string;
  tipo: "json" | "chatbot";
};

export default function WeeklyMenuDetail() {
  const params = useParams();
  const router = useRouter();
  const menuId = params.id as string;

  const [menu, setMenu] = useState<MenuSemanal | null>(null);
  const [recetasInfo, setRecetasInfo] = useState<Record<string, RecetaInfo>>({});
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [menuName, setMenuName] = useState("");

  useEffect(() => {
    loadMenuDetail();
  }, [menuId]);

  const loadMenuDetail = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      // Cargar el menú
      const res = await fetch(`/api/weekly-menu/${menuId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setMenu(data.menu);
      setMenuName(data.menu.nombre || "Mi Menú Semanal");

      // Cargar información de las recetas (solo título e imagen)
      await loadRecipesInfo(data.menu.detalle);

    } catch (error) {
      console.error("Error cargando menú:", error);
      toast.error("Error al cargar el menú");
    } finally {
      setLoading(false);
    }
  };

  const loadRecipesInfo = async (detalles: DetalleMenu[]) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const recetasMap: Record<string, RecetaInfo> = {};

    // Obtener IDs únicos de recetas
    const idsUnicos = Array.from(new Set(detalles.map(d => d.id_receta)));

    try {
      // Cargar todas las recetas favoritas
      const resFav = await fetch("/api/favoritos/all", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (resFav.ok) {
        const favs = await resFav.json();
        
        // Mapear recetas por ID
        for (const fav of favs) {
          const id = fav.tipo === "json" ? `json-${fav.id_receta}` : `chatbot-${fav.id_receta_chatbot}`;
          
          // Para recetas del ChatBot, construir la URL de la imagen desde base64
          let imageUrl = fav.imagen;
          if (fav.tipo === "chatbot" && fav.imagen_base64) {
            imageUrl = `data:image/png;base64,${fav.imagen_base64}`;
          } else if (fav.tipo === "chatbot" && !fav.imagen_base64) {
            imageUrl = null; // No hay imagen disponible
          }
          
          recetasMap[id] = {
            id,
            title: fav.nombre,
            image: imageUrl,
            tipo: fav.tipo
          };
        }
      }

      setRecetasInfo(recetasMap);

    } catch (error) {
      console.error("Error cargando info de recetas:", error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getDayIcon = (dia: string) => {
    const icons: Record<string, string> = {
      "Lunes": "1-circle-fill",
      "Martes": "2-circle-fill",
      "Miércoles": "3-circle-fill",
      "Jueves": "4-circle-fill",
      "Viernes": "5-circle-fill",
      "Sábado": "6-circle-fill",
      "Domingo": "7-circle-fill"
    };
    return icons[dia] || "circle-fill";
  };

  const getMealIcon = (comida: string) => {
    const icons: Record<string, { icon: string; color: string }> = {
      "Desayuno": { icon: "egg-fried", color: "text-orange-500" },
      "Comida": { icon: "cup-hot", color: "text-red-500" },
      "Cena": { icon: "moon-stars", color: "text-blue-500" }
    };
    return icons[comida] || { icon: "circle", color: "text-gray-500" };
  };

  const handlePrint = () => {
    window.print();
  };

  // Función para actualizar el nombre del menú
  const handleUpdateName = async () => {
    if (!menuName.trim()) {
      toast.error("El nombre no puede estar vacío");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch(`/api/weekly-menu/${menuId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nombre: menuName.trim() }),
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      // Actualizar solo el nombre, manteniendo el detalle existente
      if (menu) {
        setMenu({
          ...menu,
          nombre: data.menu.nombre
        });
      }
      setEditingName(false);
      toast.success("Nombre actualizado correctamente");
    } catch (error) {
      console.error("Error actualizando nombre:", error);
      toast.error("Error al actualizar el nombre");
    }
  };

  // Función para redirigir al detalle de la receta
  const handleRecetaClick = (idReceta: string) => {
    // Extraer el tipo y el ID real de la receta
    const [tipo, id] = idReceta.split("-");
    
    // Redirigir según el tipo de receta
    if (tipo === "json") {
      // Recetas JSON van a Shop con query parameter
      router.push(`/UI-Components/Shop?id=${id}`);
    } else if (tipo === "chatbot") {
      // Recetas ChatBot van a su página específica
      router.push(`/UI-Components/Pages/chatbot-recipe/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="px-[8%] lg:px-[12%] py-10">
        <p className="text-gray-500">Cargando menú...</p>
      </div>
    );
  }

  if (!menu) {
    return (
      <div className="px-[8%] lg:px-[12%] py-10">
        <div className="rounded border border-dashed border-gray-300 p-6 bg-white text-center">
          <p className="text-lg bg-red-100 text-red-900 px-5 py-2 rounded inline-block">
            Menú no encontrado
          </p>
          <div className="mt-4">
            <Link
              href="/UI-Components/Pages/weekly-menu"
              className="inline-flex items-center gap-2 bg-[var(--prim-color)] text-white px-4 py-2 rounded hover:opacity-90"
            >
              <i className="bi bi-arrow-left" />
              Volver a Menús
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Agrupar detalles por día
  const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const menuPorDia: Record<string, DetalleMenu[]> = {};
  
  dias.forEach(dia => {
    menuPorDia[dia] = menu.detalle.filter(d => d.dia_semana === dia);
  });

  return (
    <>
      {/* Encabezado */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5 print:hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex-1">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={menuName}
                  onChange={(e) => setMenuName(e.target.value)}
                  className="Unbounded text-2xl border-2 border-[var(--prim-color)] rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-[var(--prim-color)]"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleUpdateName();
                    if (e.key === "Escape") {
                      setEditingName(false);
                      setMenuName(menu?.nombre || "Mi Menú Semanal");
                    }
                  }}
                />
                <button
                  onClick={handleUpdateName}
                  className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                >
                  <i className="bi bi-check-lg" />
                </button>
                <button
                  onClick={() => {
                    setEditingName(false);
                    setMenuName(menu?.nombre || "Mi Menú Semanal");
                  }}
                  className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="Unbounded text-2xl">{menuName}</h1>
                <button
                  onClick={() => setEditingName(true)}
                  className="text-gray-500 hover:text-[var(--prim-color)] transition-colors"
                  title="Editar nombre"
                >
                  <i className="bi bi-pencil" />
                </button>
              </div>
            )}
          </div>
          <nav className="flex items-center text-sm">
            <Link href="/" className="Unbounded hover:underline text-lg">
              Inicio
            </Link>
            <span className="mx-2 text-lg">/</span>
            <Link href="/UI-Components/Pages/weekly-menu" className="Unbounded hover:underline text-lg">
              Menús
            </Link>
            <span className="mx-2 text-lg">/</span>
            <span className="Unbounded text-[var(--prim-color)] text-lg">
              Detalle
            </span>
          </nav>
        </div>
      </div>

      <div className="px-[8%] lg:px-[12%] py-10">
        {/* Botones de acción */}
        <div className="flex gap-3 mb-6 print:hidden">
          <Link
            href="/UI-Components/Pages/weekly-menu"
            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <i className="bi bi-arrow-left" />
            Volver
          </Link>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--prim-color)] text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            <i className="bi bi-printer" />
            Imprimir Menú
          </button>
        </div>

        {/* Menú por días */}
        <div className="space-y-6">
          {dias.map((dia) => {
            const comidas = menuPorDia[dia] || [];
            
            return (
              <div
                key={dia}
                className="border border-gray-300 rounded-lg bg-white shadow-sm overflow-hidden"
              >
                {/* Header del día */}
                <div className="bg-[var(--prim-light)] p-4 border-b border-gray-300">
                  <h2 className="font-semibold Unbounded text-xl text-gray-800 flex items-center gap-3">
                    <i className={`bi bi-${getDayIcon(dia)} text-[var(--prim-color)]`} />
                    {dia}
                  </h2>
                </div>

                {/* Comidas del día */}
                <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {comidas.map((detalle) => {
                    const receta = recetasInfo[detalle.id_receta];
                    const mealInfo = getMealIcon(detalle.comida);

                    return (
                      <div
                        key={detalle.id_detalle_menu}
                        onClick={() => receta && handleRecetaClick(detalle.id_receta)}
                        className={`border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow ${
                          receta ? "cursor-pointer hover:border-[var(--prim-color)]" : ""
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <i className={`bi bi-${mealInfo.icon} ${mealInfo.color} text-xl`} />
                          <h3 className="font-semibold text-gray-800">{detalle.comida}</h3>
                        </div>

                        {receta ? (
                          <>
                            {receta.image && receta.image !== "/images/recipe-placeholder.png" && (
                              <div className="w-full h-32 bg-gray-100 rounded-lg mb-3 overflow-hidden">
                                <img
                                  src={receta.image}
                                  alt={receta.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              {receta.title}
                            </p>
                            <span className={`inline-block text-xs px-2 py-1 rounded-full ${
                              receta.tipo === "chatbot"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-green-100 text-green-700"
                            }`}>
                              {receta.tipo === "chatbot" ? "🤖 ChatBot" : "📋 Receta"}
                            </span>
                          </>
                        ) : (
                          <p className="text-sm text-gray-500 italic">
                            Receta no disponible
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

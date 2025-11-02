"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

const Item: React.FC<{ icon: string; title: string; desc: string }> = ({
  icon,
  title,
  desc,
}) => (
  <div className="feature-card flex items-center gap-3 px-3 py-5 rounded-lg bg-[var(--prim-light)] transition-all duration-300">
    <i
      className={`${icon} icon text-2xl rounded-full bg-[var(--prim-color)] px-3 py-2 text-white flex items-center justify-center`}
    ></i>
    <div className="flex flex-col">
      <h2 className="font-semibold Unbounded">{title}</h2>
      <p className="text-gray-700">{desc}</p>
    </div>
  </div>
);

export default function EditAccount() {
  const [usuario, setUsuario] = useState<{
    id_usuario?: number;
    nombre?: string;
    email?: string;
  }>({});

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    nuevaContrasena: "",
    confirmarContrasena: "",
  });

  const [mensaje, setMensaje] = useState("");

  // 🧩 Cargar usuario desde localStorage
  useEffect(() => {
    const user = localStorage.getItem("usuario");
    if (user) {
      const parsed = JSON.parse(user);
      setUsuario(parsed);
      setForm({
        nombre: parsed.nombre || parsed.usuario || "",
        email: parsed.email || "",
        nuevaContrasena: "",
        confirmarContrasena: "",
      });
    }
  }, []);

  // 🧠 Manejar cambios de input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🧾 Validar correo
  const emailRegex =
    /^[\w.%+-]+@(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com)$/i;

  // 💾 Actualizar datos
  const handleUpdate = async () => {
    setMensaje("");
    const { nombre, email, nuevaContrasena, confirmarContrasena } = form;

    // Validaciones base
    if (!nombre.trim() || !email.trim())
      return setMensaje("⚠️ Todos los campos obligatorios deben completarse.");

    if (!emailRegex.test(email))
      return setMensaje(
        "❌ Ingresa un correo válido (Gmail, Hotmail, Outlook o Yahoo)."
      );

    // Validar contraseñas (solo si se llenan)
    if (nuevaContrasena || confirmarContrasena) {
      if (nuevaContrasena !== confirmarContrasena)
        return setMensaje("❌ Las contraseñas no coinciden.");
      if (nuevaContrasena.length < 8)
        return setMensaje("❌ La contraseña debe tener al menos 8 caracteres.");
    }

    // Verificar ID del usuario
    if (!usuario.id_usuario) {
      return setMensaje("❌ No se encontró información del usuario en sesión.");
    }

    try {
      const res = await fetch(`/api/usuarios/${usuario.id_usuario}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          email,
          ...(nuevaContrasena ? { contrasena: nuevaContrasena } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al actualizar datos.");

      // Si el backend responde con "Correo ya registrado"
      if (data.error?.includes("correo"))
        return setMensaje("❌ Este correo ya está registrado.");

      // 🔁 Actualizar localStorage con los nuevos datos
      const updatedUser = {
        ...usuario,
        nombre,
        email,
      };
      localStorage.setItem("usuario", JSON.stringify(updatedUser));

      setMensaje("✅ Perfil actualizado correctamente.");
      setForm({
        ...form,
        nuevaContrasena: "",
        confirmarContrasena: "",
      });
    } catch (error) {
      if (error instanceof Error)
        setMensaje(`❌ ${error.message}`);
      else setMensaje("❌ Error desconocido al actualizar.");
    }
  };

  return (
    <>
      {/* Encabezado */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5">
        <div className="flex justify-between items-center">
          <h2 className="Unbounded text-2xl">Editar perfil</h2>
          <div className="flex">
            <Link href="/" className="text-2xl Unbounded">
              Inicio &nbsp; :
            </Link>
            <h2 className="Unbounded text-2xl text-[var(--prim-color)]">
              &nbsp; Editar perfil
            </h2>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="px-[8%] lg:px-[12%] py-5">
        <div className="flex flex-col lg:flex-row justify-between gap-5">
          {/* Imagen chef / avatar */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center items-center border border-gray-300 px-5 py-8 rounded-lg bg-[#F8FFF6]">
            <Image
              src="/images/cheff.png"
              width={220}
              height={220}
              alt="Chef SaborBot"
              className="rounded-full border-4 border-[var(--prim-color)] shadow-md mb-4"
            />
            <h3 className="Unbounded text-xl text-[var(--prim-color)]">
              ¡Bienvenido chef {form.nombre || ""}!
            </h3>
            <p className="text-md text-gray-700 text-center mt-2">
              Edita tus datos y mantén tu perfil actualizado para disfrutar
              recomendaciones y funciones personalizadas de SaborBot.
            </p>
          </div>

          {/* Formulario edición */}
          <div className="w-full lg:w-1/2 gap-3 border border-gray-300 px-5 py-8 rounded-lg bg-white shadow hover:border-[var(--prim-color)]">
            <h2 className="Unbounded text-xl mb-10">Editar datos</h2>

            <div className="flex flex-col mb-5">
              <label className="Unbounded mb-2">Nombre de usuario *</label>
              <input
                type="text"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
                placeholder="Nombre de usuario"
              />
            </div>

            <div className="flex flex-col mb-5">
              <label className="Unbounded mb-2">Correo electrónico *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
                placeholder="Correo electrónico"
              />
            </div>

            <div className="flex flex-col mb-5">
              <label className="Unbounded mb-2">Nueva contraseña</label>
              <input
                type="password"
                name="nuevaContrasena"
                value={form.nuevaContrasena}
                onChange={handleChange}
                placeholder="Deja en blanco para no cambiar"
                className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
              />
            </div>

            <div className="flex flex-col mb-5">
              <label className="Unbounded mb-2">
                Confirmar nueva contraseña
              </label>
              <input
                type="password"
                name="confirmarContrasena"
                value={form.confirmarContrasena}
                onChange={handleChange}
                placeholder="Confirma nueva contraseña"
                className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
              />
            </div>

            {mensaje && (
              <p
                className={`mb-3 text-sm ${
                  mensaje.startsWith("✅")
                    ? "text-green-600"
                    : mensaje.startsWith("❌")
                    ? "text-red-600"
                    : "text-gray-700"
                }`}
              >
                {mensaje}
              </p>
            )}

            <button
              type="button"
              onClick={handleUpdate}
              className="px-6 py-2 rounded-md Unbounded font-normal text-sm tracking-wide text-white 
              bg-[var(--prim-color)] shadow-sm hover:shadow-md 
              hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] 
              transition-all duration-300 ease-in-out cursor-pointer"
            >
              Actualizar perfil
            </button>
          </div>
        </div>
      </div>

      {/* Cards inferiores */}
      <div className="px-[8%] lg:px-[12%] py-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Item
            icon="bi bi-egg-fried"
            title="Recetas auténticas"
            desc="Platillos mexicanos con sabores únicos y pasos detallados."
          />
          <Item
            icon="bi bi-funnel"
            title="Filtros dietarios"
            desc="Opciones veganas, sin gluten, sin lactosa y saludables."
          />
          <Item
            icon="bi bi-robot"
            title="Asistencia SaborBot"
            desc="Atención inmediata y consejos útiles las 24 horas de la semana."
          />
        </div>
      </div>
    </>
  );
}

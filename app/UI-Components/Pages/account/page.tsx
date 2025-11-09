"use client";
import { useState } from "react";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";

export default function Account() {
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const [showPasswordLogin, setShowPasswordLogin] = useState(false);
  const [showPasswordRegister, setShowPasswordRegister] = useState(false);

  const [login, setLogin] = useState({ email: "", contrasena: "" });
  const [registro, setRegistro] = useState({
    nombre: "",
    email: "",
    contrasena: "",
  });

  // 🔹 Registrar usuario
  const handleRegister = async () => {
    const { nombre, email, contrasena } = registro;

    if (!acceptTerms) return setMensaje("⚠ Debes aceptar la política de privacidad.");
    if (!nombre || !email || !contrasena) return setMensaje("⚠ Todos los campos son obligatorios.");

    const emailRegex =
      /^[\w.%+-]+@(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com)$/i;
    if (!emailRegex.test(email))
      return setMensaje(
        "❌ Ingresa un correo válido (Gmail, Hotmail, Outlook o Yahoo)."
      );

    // Corrección en regex de password: escapar el punto; usar lookaheads correctamente
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(contrasena))
      return setMensaje(
        "❌ La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número."
      );

    try {
      const res = await fetch("/api/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registro),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error en el registro.");

      setMensaje("✅ Usuario registrado correctamente. ¡Revisa tu correo para el mensaje de bienvenida!");
      setRegistro({ nombre: "", email: "", contrasena: "" });
    } catch (error) {
      if (error instanceof Error) setMensaje(`❌ ${error.message}`);
      else setMensaje("❌ Error desconocido al registrar usuario.");
    }
  };

  // 🔹 Iniciar sesión
  const handleLogin = async () => {
    const { email, contrasena } = login;

    if (!email || !contrasena) return setMensaje("⚠ Debes llenar ambos campos.");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(login),
      });
      const data = await res.json();

      if (
        data.error === "Contraseña incorrecta." ||
        data.error === "Usuario no encontrado."
      )
        return setMensaje("❌ Usuario y/o contraseña incorrecto.");

      if (!res.ok) throw new Error(data.error || "Error al iniciar sesión.");

      // Guardar sesión
      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));

      // 🔁 Refrescar para actualizar menú
      window.location.href = "/";
    } catch (error) {
      if (error instanceof Error) setMensaje(`❌ ${error.message}`);
      else setMensaje("❌ Error desconocido al iniciar sesión.");
    }
  };

  // 🔸 Componente de item inferior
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

  return (
    <>
      {/* Encabezado */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5">
        <div className="flex justify-between items-center">
          <h2 className="Unbounded text-2xl">Cuenta</h2>
          <div className="flex">
            <Link href="/" className="text-2xl Unbounded">
              Inicio &nbsp; :
            </Link>
            <h2 className="Unbounded text-2xl text-[var(--prim-color)]">
              &nbsp; Cuenta
            </h2>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="px-[8%] lg:px-[12%] py-5">
        <div className="flex flex-col lg:flex-row justify-between gap-5">
          {/* Login */}
          <div className="w-full lg:w-1/2 border border-gray-300 px-5 py-8 rounded-lg hover:border-[var(--prim-color)]">
            <h2 className="Unbounded text-xl mb-10">Iniciar sesión</h2>
            <div className="flex flex-col mb-5">
              <label className="Unbounded mb-2">Correo electrónico *</label>
              <input
                type="email"
                placeholder="Correo electrónico"
                value={login.email}
                onChange={(e) => setLogin({ ...login, email: e.target.value })}
                className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
              />
            </div>

            <div className="flex flex-col mb-5 relative">
              <label className="Unbounded mb-2">Contraseña *</label>
              <input
                type={showPasswordLogin ? "text" : "password"}
                placeholder="Contraseña"
                value={login.contrasena}
                onChange={(e) =>
                  setLogin({ ...login, contrasena: e.target.value })
                }
                className="rounded-md border border-gray-300 p-3 pr-10 focus:outline-none focus:border-[var(--prim-color)]"
              />
              <i
                onClick={() => setShowPasswordLogin(!showPasswordLogin)}
                className={`bi ${showPasswordLogin ? "bi-eye-slash" : "bi-eye"
                  } absolute right-3 top-[46px] text-gray-500 cursor-pointer`}
              ></i>
            </div>

            <Link
              href="/UI-Components/Pages/forgot-password"
              className="text-sm text-[var(--prim-color)] hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
            <br />
            <button
              onClick={handleLogin}
              className="mt-4 px-6 py-2 rounded-md Unbounded text-sm bg-[var(--prim-color)] text-white hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] transition-all duration-300 cursor-pointer"
            >
              Iniciar sesión
            </button>
          </div>

          {/* Registro */}
          <div className="w-full lg:w-1/2 border border-gray-300 px-5 py-8 rounded-lg hover:border-[var(--prim-color)]">
            <h2 className="Unbounded text-xl mb-10">Registrarse</h2>
            <div className="flex flex-col mb-5">
              <label className="Unbounded mb-2">Nombre de usuario *</label>
              <input
                type="text"
                placeholder="Nombre de usuario"
                value={registro.nombre}
                onChange={(e) =>
                  setRegistro({ ...registro, nombre: e.target.value })
                }
                className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
              />
            </div>

            <div className="flex flex-col mb-5">
              <label className="Unbounded mb-2">Correo electrónico *</label>
              <input
                type="email"
                placeholder="Correo electrónico"
                value={registro.email}
                onChange={(e) =>
                  setRegistro({ ...registro, email: e.target.value })
                }
                className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
              />
            </div>

            <div className="flex flex-col mb-5 relative">
              <label className="Unbounded mb-2">Contraseña *</label>
              <input
                type={showPasswordRegister ? "text" : "password"}
                placeholder="Contraseña"
                value={registro.contrasena}
                onChange={(e) =>
                  setRegistro({ ...registro, contrasena: e.target.value })
                }
                className="rounded-md border border-gray-300 p-3 pr-10 focus:outline-none focus:border-[var(--prim-color)]"
              />
              <i
                onClick={() => setShowPasswordRegister(!showPasswordRegister)}
                className={`bi ${showPasswordRegister ? "bi-eye-slash" : "bi-eye"
                  } absolute right-3 top-[46px] text-gray-500 cursor-pointer`}
              ></i>
            </div>

            <div className="flex items-center mb-5">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="w-4 h-4 mr-2 accent-[var(--prim-color)] cursor-pointer"
              />
              <label className="text-gray-700 text-md">
                Acepto la{" "}
                <span
                  onClick={() => setShowModal(true)}
                  className="text-[var(--prim-color)] hover:underline cursor-pointer"
                >
                  política de privacidad
                </span>
                .
              </label>
            </div>

            <button
              onClick={handleRegister}
              disabled={!acceptTerms}
              className={`px-6 py-2 rounded-md Unbounded text-sm tracking-wide text-white shadow-sm 
              ${
                acceptTerms
                  ? "bg-[var(--prim-color)] hover:shadow-md hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] cursor-pointer"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              Registrarse
            </button>
          </div>
        </div>

        {mensaje && (
          <p
            className={`text-center mt-6 text-sm ${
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
      </div>

      {/* Modal de Política de Privacidad */}
      {showModal && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/60 z-[9999]">
          <div className="bg-white w-[90%] lg:w-[50%] rounded-lg shadow-lg p-6 relative z-[10000]">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-4 text-gray-600 hover:text-[var(--prim-color)] text-2xl cursor-pointer"
            >
              &times;
            </button>

            <h2 className="text-lg lg:text-xl Unbounded text-[var(--prim-color)] mb-4">
              Política de Privacidad y Términos de Uso
            </h2>

            <div className="max-h-[60vh] overflow-y-auto text-gray-700 text-[13px] leading-relaxed space-y-3 pr-2">
              <p>
                Al registrarte en SaborBot, aceptas que tus datos personales se
                utilicen únicamente con fines de autenticación, personalización
                y mejora de la experiencia en la plataforma.
              </p>
              <p>
                Nos comprometemos a no compartir, vender ni divulgar tu
                información a terceros sin tu consentimiento expreso, salvo que
                sea requerido por ley.
              </p>
              <p>
                Los usuarios son responsables de mantener la confidencialidad de
                sus credenciales y del uso adecuado de la aplicación.
              </p>
              <p>
                Puedes solicitar la eliminación o modificación de tus datos en
                cualquier momento contactando a soporte.
              </p>
              <p>
                SaborBot se reserva el derecho de actualizar estos términos
                cuando sea necesario. Se recomienda revisarlos periódicamente.
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-2 rounded-md bg-[var(--prim-color)] text-white hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] transition-all duration-300 cursor-pointer"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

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

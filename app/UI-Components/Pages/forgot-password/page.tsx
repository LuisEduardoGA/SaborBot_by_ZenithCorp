"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const Item = ({
    icon,
    title,
    desc,
  }: {
    icon: string;
    title: string;
    desc: string;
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

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");
    
    if (!email) {
      setMensaje("⚠ El correo electrónico es requerido");
      return;
    }

    const emailRegex = /^[\w.%+-]+@(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com)$/i;
    if (!emailRegex.test(email)) {
      setMensaje("❌ Ingresa un correo válido (Gmail, Hotmail, Outlook o Yahoo)");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setSent(true);
        setMensaje("✅ " + data.message);
      } else {
        setMensaje("❌ " + data.error);
      }
    } catch (error) {
      setMensaje("❌ Error al procesar la solicitud. Inténtalo más tarde.");
    }

    setLoading(false);
  };

  return (
    <>
      {/* Encabezado con el mismo diseño */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5">
        <div className="flex justify-between items-center">
          <h2 className="Unbounded text-2xl">Seguridad</h2>
          <div className="flex">
            <Link href="/" className="text-2xl Unbounded">
               &nbsp; 
            </Link>
            <h2 className="Unbounded text-2xl text-[var(--prim-color)]">
              &nbsp; Recuperar contraseña
            </h2>
          </div>
        </div>
      </div>

      {/* Contenido central mimetizando las tarjetas */}
      <div className="px-[8%] lg:px-[12%] py-5">
        <div className="flex flex-col lg:flex-row justify-between gap-5">
          <div className="w-full lg:w-1/2 gap-3 border border-gray-300 px-5 py-8 rounded-lg hover:border-[var(--prim-color)]">
            <h2 className="Unbounded text-xl mb-3">Recuperar contraseña</h2>
            <p className="text-gray-700 mb-8">
              Ingresa el correo asociado a tu cuenta y te enviaremos las
              instrucciones para restablecer tu contraseña.
            </p>

            {!sent ? (
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col mb-5">
                  <label className="Unbounded mb-2">Correo electrónico *</label>
                  <input
                    type="email"
                    required
                    placeholder="tu@correo.com"
                    className="rounded-md border border-gray-300 p-3 focus:outline-none focus:border-[var(--prim-color)]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`px-6 py-2 rounded-md Unbounded font-normal text-sm tracking-wide text-white 
                  shadow-sm hover:shadow-md transition-all duration-300 ease-in-out ${
                    loading 
                      ? "bg-gray-400 cursor-not-allowed" 
                      : "bg-[var(--prim-color)] hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] cursor-pointer"
                  }`}
                >
                  {loading ? (
                    <>
                      <i className="bi bi-hourglass-split animate-spin mr-2"></i>
                      Enviando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-envelope mr-2"></i>
                      Enviar instrucciones
                    </>
                  )}
                </button>

                {/* Mensaje de estado */}
                {mensaje && !sent && (
                  <div
                    className={`mt-4 p-3 rounded-md text-sm ${
                      mensaje.startsWith("✅")
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : mensaje.startsWith("❌")
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-yellow-50 text-yellow-700 border border-yellow-200"
                    }`}
                  >
                    {mensaje}
                  </div>
                )}

                <div className="mt-6">
                  <Link
                    href="/UI-Components/Pages/account"
                    className="text-sm text-[var(--prim-color)] hover:underline Unbounded"
                  >
                    <i className="bi bi-arrow-left mr-1" />
                    Volver a iniciar sesión
                  </Link>
                </div>
              </form>
            ) : (
              <div className="rounded-md border border-green-200 bg-green-50 p-4">
                <div className="flex items-start gap-3">
                  <i className="bi bi-check-circle text-xl text-green-600" />
                  <div>
                    <p className="Unbounded mb-2 text-green-800">¡Solicitud procesada! 📧</p>
                    <p className="text-green-700 mb-3">
                      Si <span className="font-medium">{email}</span> está registrado, 
                      recibirás un <strong>PIN de 6 dígitos</strong> en tu correo
                    </p>
                    
                    <div className="bg-white border border-green-300 rounded-md p-3 mb-4">
                      <p className="text-sm text-green-800 font-medium mb-1">
                        📋 Próximos pasos:
                      </p>
                      <ol className="text-sm text-green-700 space-y-1">
                        <li>1. Revisa tu correo electrónico (incluyendo spam)</li>
                        <li>2. Si recibes el correo, copia el PIN de 6 dígitos</li>
                        <li>3. Haz clic en el enlace del correo</li>
                        <li>4. Ingresa el PIN y tu nueva contraseña</li>
                      </ol>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                      <p className="text-xs text-blue-800 mb-1">
                        🔒 <strong>Nota de seguridad:</strong>
                      </p>
                      <p className="text-xs text-blue-700">
                        Por tu seguridad, no confirmamos si el email existe en nuestro sistema. 
                        Si no recibes el correo, es posible que no tengas una cuenta con este email.
                      </p>
                    </div>

                    <p className="text-xs text-green-600 mb-4">
                      ⏰ Si recibes el correo, el PIN expira en 1 hora por seguridad
                    </p>
                    
                    <div className="space-y-2">
                      <Link
                        href="/UI-Components/Pages/account"
                        className="inline-block text-sm text-[var(--prim-color)] hover:underline Unbounded"
                      >
                        <i className="bi bi-box-arrow-in-right mr-1" />
                        Volver al login
                      </Link>
                      
                      <div>
                        <button
                          onClick={() => {
                            setSent(false);
                            setEmail("");
                            setMensaje("");
                          }}
                          className="text-sm text-gray-600 hover:text-gray-800 hover:underline"
                        >
                          <i className="bi bi-arrow-counterclockwise mr-1" />
                          Enviar a otro correo
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Lado derecho opcional */}
          <div className="w-full lg:w-1/2 gap-3 border border-gray-300 px-5 py-8 rounded-lg hover:border-[var(--prim-color)]">
            <h2 className="Unbounded text-xl mb-3">¿No tienes cuenta?</h2>
            <p className="text-gray-700 mb-6">
              Crea una cuenta para disfrutar de la experiencia completa en
              SaborBot.
            </p>
            <Link
              href="/UI-Components/Pages/account"
              className="inline-flex items-center gap-2 px-6 py-2 rounded-md Unbounded font-normal text-sm tracking-wide text-white 
              bg-[var(--prim-color)] shadow-sm hover:shadow-md 
              hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] 
              transition-all duration-300 ease-in-out"
            >
              <i className="bi bi-person-plus" />
              Ir a registro
            </Link>
          </div>
        </div>
      </div>

      {/* Cards inferiores */}
      <div className="px-[8%] lg:px-[12%] py-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Item
            icon="bi bi-person-check"
            title="Inicia sesión fácilmente"
            desc="Accede a tu cuenta en segundos y guarda tu progreso culinario."
          />
          <Item
            icon="bi bi-people"
            title="Pertenece a la comunidad"
            desc="Únete a miles de cocineros y comparte tus mejores recetas."
          />
          <Item
            icon="bi bi-heart"
            title="Guarda tus favoritas"
            desc="Conserva tus platillos preferidos al iniciar sesión con SaborBot."
          />
        </div>
      </div>
    </>
  );
}

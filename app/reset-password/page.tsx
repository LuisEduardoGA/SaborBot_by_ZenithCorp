"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [usuario, setUsuario] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    pin: "",
    nuevaContrasena: "",
    confirmarContrasena: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  // Verificar token al cargar la página
  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setLoading(false);
      return;
    }

    verifyToken();
  }, [token]);

  const verifyToken = async () => {
    try {
      const response = await fetch(`/api/reset-password?token=${token}`);
      const data = await response.json();

      if (data.valid) {
        setTokenValid(true);
        setUsuario(data.usuario);
      } else {
        setTokenValid(false);
        setMensaje(data.error || 'Token inválido');
      }
    } catch (error) {
      setTokenValid(false);
      setMensaje('Error verificando el token');
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");

    const { pin, nuevaContrasena, confirmarContrasena } = formData;

    // Validaciones
    if (!pin || !nuevaContrasena || !confirmarContrasena) {
      setMensaje("⚠ Todos los campos son obligatorios");
      return;
    }

    if (pin.length !== 6 || !/^\d{6}$/.test(pin)) {
      setMensaje("⚠ El PIN debe ser de 6 dígitos");
      return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
      setMensaje("⚠ Las contraseñas no coinciden");
      return;
    }

    if (nuevaContrasena.length < 8) {
      setMensaje("⚠ La contraseña debe tener al menos 8 caracteres");
      return;
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(nuevaContrasena)) {
      setMensaje("⚠ La contraseña debe tener al menos una mayúscula y un número");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          pin,
          nuevaContrasena,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setMensaje("✅ Contraseña restablecida exitosamente");
        setTimeout(() => {
          router.push('/UI-Components/Pages/account');
        }, 3000);
      } else {
        setMensaje(`❌ ${data.error}`);
      }
    } catch (error) {
      setMensaje("❌ Error al restablecer la contraseña");
    }

    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--prim-color)] mx-auto"></div>
          <p className="mt-4 text-gray-600">Verificando token...</p>
        </div>
      </div>
    );
  }

  if (!token || !tokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Token Inválido</h1>
          <p className="text-gray-600 mb-6">
            {mensaje || "El enlace de recuperación no es válido o ha expirado."}
          </p>
          <Link
            href="/UI-Components/Pages/forgot-password"
            className="inline-block px-6 py-2 bg-[var(--prim-color)] text-white rounded-md hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] transition-all duration-300"
          >
            Solicitar nuevo enlace
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-green-600 mb-4">¡Contraseña Restablecida!</h1>
          <p className="text-gray-600 mb-6">
            Tu contraseña ha sido actualizada exitosamente. 
            Serás redirigido a la página de login en unos segundos.
          </p>
          <Link
            href="/UI-Components/Pages/account"
            className="inline-block px-6 py-2 bg-[var(--prim-color)] text-white rounded-md hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)] transition-all duration-300"
          >
            Ir a iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="px-[8%] lg:px-[12%] bg-[#E6F9EF] py-5">
        <div className="flex justify-between items-center">
          <h2 className="Unbounded text-2xl">Restablecer Contraseña</h2>
          <div className="flex">
            <Link href="/" className="text-2xl Unbounded">
              Inicio &nbsp; :
            </Link>
            <h2 className="Unbounded text-2xl text-[var(--prim-color)]">
              &nbsp; Reset Password
            </h2>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-[8%] lg:px-[12%] py-10">
        <div className="max-w-md mx-auto">
          <div className="border border-gray-300 px-8 py-10 rounded-lg hover:border-[var(--prim-color)] transition-all duration-300">
            <div className="text-center mb-8">
              <div className="text-4xl mb-4">🔐</div>
              <h2 className="Unbounded text-xl mb-2">Restablecer Contraseña</h2>
              <p className="text-gray-600 text-sm">
                Hola <strong>{usuario?.nombre}</strong>, ingresa el PIN de tu correo y tu nueva contraseña
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* PIN Field */}
              <div className="flex flex-col mb-6">
                <label className="Unbounded mb-2 text-sm">
                  PIN de Verificación (6 dígitos) *
                </label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={formData.pin}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setFormData({ ...formData, pin: value });
                  }}
                  className="rounded-md border border-gray-300 p-3 text-center text-lg font-mono tracking-widest focus:outline-none focus:border-[var(--prim-color)]"
                  disabled={submitting}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Revisa tu correo electrónico ({usuario?.email})
                </p>
              </div>

              {/* New Password */}
              <div className="flex flex-col mb-5 relative">
                <label className="Unbounded mb-2 text-sm">Nueva Contraseña *</label>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Nueva contraseña"
                  value={formData.nuevaContrasena}
                  onChange={(e) =>
                    setFormData({ ...formData, nuevaContrasena: e.target.value })
                  }
                  className="rounded-md border border-gray-300 p-3 pr-10 focus:outline-none focus:border-[var(--prim-color)]"
                  disabled={submitting}
                />
                <i
                  onClick={() => setShowPassword(!showPassword)}
                  className={`bi ${
                    showPassword ? "bi-eye-slash" : "bi-eye"
                  } absolute right-3 top-[46px] text-gray-500 cursor-pointer`}
                />
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col mb-6 relative">
                <label className="Unbounded mb-2 text-sm">Confirmar Contraseña *</label>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirmar contraseña"
                  value={formData.confirmarContrasena}
                  onChange={(e) =>
                    setFormData({ ...formData, confirmarContrasena: e.target.value })
                  }
                  className="rounded-md border border-gray-300 p-3 pr-10 focus:outline-none focus:border-[var(--prim-color)]"
                  disabled={submitting}
                />
                <i
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className={`bi ${
                    showConfirmPassword ? "bi-eye-slash" : "bi-eye"
                  } absolute right-3 top-[46px] text-gray-500 cursor-pointer`}
                />
              </div>

              {/* Requirements */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-6">
                <p className="text-xs text-blue-800 font-medium mb-1">
                  Requisitos de la contraseña:
                </p>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• Mínimo 8 caracteres</li>
                  <li>• Al menos 1 letra mayúscula</li>
                  <li>• Al menos 1 número</li>
                </ul>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className={`w-full px-6 py-3 rounded-md Unbounded text-sm font-medium transition-all duration-300 ${
                  submitting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[var(--prim-color)] hover:bg-[var(--prim-light)] hover:text-[var(--prim-color)]"
                } text-white`}
              >
                {submitting ? (
                  <>
                    <i className="bi bi-hourglass-split animate-spin mr-2"></i>
                    Restableciendo...
                  </>
                ) : (
                  <>
                    <i className="bi bi-shield-check mr-2"></i>
                    Restablecer Contraseña
                  </>
                )}
              </button>
            </form>

            {/* Message */}
            {mensaje && (
              <div
                className={`mt-4 p-3 rounded-md text-sm text-center ${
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

            {/* Back Link */}
            <div className="text-center mt-6">
              <Link
                href="/UI-Components/Pages/account"
                className="text-sm text-[var(--prim-color)] hover:underline"
              >
                <i className="bi bi-arrow-left mr-1"></i>
                Volver al login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
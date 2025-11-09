"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    email: "",
    contrasena: "",
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<'success' | 'error' | ''>('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpiar mensaje al escribir
    if (mensaje) {
      setMensaje("");
      setTipoMensaje('');
    }
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      setMensaje("⚠️ El correo electrónico es requerido");
      setTipoMensaje('error');
      return false;
    }

    if (!formData.contrasena.trim()) {
      setMensaje("⚠️ La contraseña es requerida");
      setTipoMensaje('error');
      return false;
    }

    const emailRegex = /^[\w.%+-]+@(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com)$/i;
    if (!emailRegex.test(formData.email)) {
      setMensaje("❌ Ingresa un correo válido (Gmail, Hotmail, Outlook o Yahoo)");
      setTipoMensaje('error');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setMensaje("");

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        // 🎉 Login exitoso
        setMensaje(`¡Bienvenido de vuelta, ${data.usuario.nombre}! 🎉`);
        setTipoMensaje('success');
        
        // Usar el hook de autenticación
        login(data.token, data.usuario);
        
        // Redirigir después de 1.5 segundos
        setTimeout(() => {
          router.push('/');
        }, 1500);
        
      } else {
        setMensaje(data.error || 'Error al iniciar sesión');
        setTipoMensaje('error');
      }
    } catch (error) {
      console.error('Error en login:', error);
      setMensaje('Error de conexión. Intenta nuevamente.');
      setTipoMensaje('error');
    } finally {
      setLoading(false);
    }
  };

  const FeatureCard = ({
    icon,
    title,
    desc,
  }: {
    icon: string;
    title: string;
    desc: string;
  }) => (
    <div className="feature-card flex items-center gap-3 px-3 py-5 rounded-lg bg-[var(--prim-light)] transition-all duration-300 hover:shadow-md">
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
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header con navegación */}
      <div className="bg-white shadow-sm border-b">
        <div className="mx-auto px-[var(--page-x)] py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 bg-[var(--prim-color)] rounded-full flex items-center justify-center">
                <i className="bi bi-robot text-white text-xl"></i>
              </div>
              <span className="text-2xl font-bold Unbounded text-[var(--prim-color)]">
                SaborBot
              </span>
            </Link>
            
            <Link 
              href="/" 
              className="text-gray-600 hover:text-[var(--prim-color)] transition-colors"
            >
              <i className="bi bi-arrow-left mr-2"></i>
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-[var(--page-x)] py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          
          {/* 📱 Columna izquierda - Información */}
          <div className="space-y-8">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl lg:text-5xl font-bold Unbounded text-gray-800 mb-6">
                ¡Bienvenido de vuelta!
                <span className="block text-[var(--prim-color)] text-3xl lg:text-4xl mt-2">
                  🍽️ Tu chef personal te espera
                </span>
              </h1>
              <p className="text-gray-600 text-lg leading-relaxed">
                Ingresa a tu cuenta para acceder a todas tus recetas favoritas, 
                historial de conversaciones y recomendaciones personalizadas.
              </p>
            </div>

            {/* Características */}
            <div className="space-y-4">
              <FeatureCard
                icon="bi bi-heart-fill"
                title="Recetas Favoritas"
                desc="Accede a todas tus recetas guardadas al instante"
              />
              
              <FeatureCard
                icon="bi bi-chat-dots-fill"
                title="Historial Personalizado"
                desc="Continúa conversaciones previas con tu chef virtual"
              />
              
              <FeatureCard
                icon="bi bi-calendar-week"
                title="Menús Semanales"
                desc="Planifica tus comidas de toda la semana"
              />
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 text-sm flex items-start gap-2">
                <i className="bi bi-lightbulb-fill text-yellow-600 mt-0.5"></i>
                <span>
                  <strong>¿Nuevo en SaborBot?</strong> 
                  <Link href="/UI-Components/Pages/account" className="text-[var(--prim-color)] hover:underline ml-1">
                    Crea tu cuenta aquí
                  </Link>
                </span>
              </p>
            </div>
          </div>

          {/* 📝 Columna derecha - Formulario */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-[var(--prim-color)] rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="bi bi-person-circle text-white text-3xl"></i>
              </div>
              <h2 className="text-2xl font-bold Unbounded text-gray-800">
                Iniciar Sesión
              </h2>
              <p className="text-gray-600 mt-2">
                Ingresa tus credenciales para continuar
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Campo Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="bi bi-envelope mr-2 text-[var(--prim-color)]"></i>
                  Correo electrónico
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="tu@email.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--prim-color)] focus:border-transparent outline-none transition-all duration-300"
                  required
                />
              </div>

              {/* Campo Contraseña */}
              <div>
                <label htmlFor="contrasena" className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="bi bi-lock mr-2 text-[var(--prim-color)]"></i>
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="contrasena"
                    name="contrasena"
                    value={formData.contrasena}
                    onChange={handleInputChange}
                    placeholder="Tu contraseña"
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--prim-color)] focus:border-transparent outline-none transition-all duration-300"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-[var(--prim-color)] transition-colors"
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>

              {/* Enlace de ¿Olvidaste tu contraseña? */}
              <div className="text-right">
                <Link 
                  href="/UI-Components/Pages/forgot-password" 
                  className="text-sm text-[var(--prim-color)] hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>

              {/* Mensaje de estado */}
              {mensaje && (
                <div className={`p-4 rounded-lg border ${
                  tipoMensaje === 'success' 
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}>
                  <p className="text-sm font-medium">{mensaje}</p>
                </div>
              )}

              {/* Botón de envío */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[var(--prim-color)] text-white py-3 px-6 rounded-lg font-semibold 
                         hover:bg-[var(--prim-dark)] transition-all duration-300 
                         disabled:opacity-50 disabled:cursor-not-allowed
                         focus:ring-4 focus:ring-[var(--prim-color)]/20"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Iniciando sesión...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <i className="bi bi-box-arrow-in-right"></i>
                    Iniciar Sesión
                  </span>
                )}
              </button>
            </form>

            {/* Separador */}
            <div className="mt-8 pt-6 border-t border-gray-200 text-center">
              <p className="text-gray-600">
                ¿No tienes cuenta?{" "}
                <Link 
                  href="/UI-Components/Pages/account" 
                  className="text-[var(--prim-color)] font-semibold hover:underline"
                >
                  Regístrate gratis
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
// app/test-email/page.tsx
'use client';
import { useState } from 'react';

export default function TestEmailPage() {
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [configStatus, setConfigStatus] = useState<any>(null);

  const checkConfig = async () => {
    try {
      const response = await fetch('/api/test-email');
      const data = await response.json();
      setConfigStatus(data);
    } catch (error) {
      setMessage('Error verificando configuración');
    }
  };

  const sendTestEmail = async () => {
    if (!email || !nombre) {
      setMessage('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, nombre }),
      });

      const data = await response.json();
      setMessage(data.message || data.error);
    } catch (error) {
      setMessage('Error enviando correo de prueba');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
          🧪 Test de Correo de Bienvenida
        </h1>

        {/* Verificar Configuración */}
        <div className="mb-6">
          <button
            onClick={checkConfig}
            className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors"
          >
            🔍 Verificar Configuración
          </button>
          
          {configStatus && (
            <div className={`mt-3 p-3 rounded ${
              configStatus.status === 'OK' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              <p className="font-semibold">{configStatus.message}</p>
              <div className="mt-2 text-sm">
                <p>📧 Email: {configStatus.config?.emailConfigured ? '✅' : '❌'}</p>
                <p>🔐 Password: {configStatus.config?.passwordConfigured ? '✅' : '❌'}</p>
                <p>🌐 Host: {configStatus.config?.hostConfigured ? '✅' : '❌'}</p>
                <p>🔌 Port: {configStatus.config?.portConfigured ? '✅' : '❌'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Formulario de Prueba */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tu nombre"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="tu@correo.com"
            />
          </div>

          <button
            onClick={sendTestEmail}
            disabled={loading}
            className="w-full bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 transition-colors disabled:opacity-50"
          >
            {loading ? '📨 Enviando...' : '🚀 Enviar Correo de Prueba'}
          </button>
        </div>

        {/* Mensaje */}
        {message && (
          <div className={`mt-4 p-3 rounded ${
            message.includes('exitosamente') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}

        {/* Instrucciones */}
        <div className="mt-6 p-4 bg-yellow-50 border-l-4 border-yellow-400">
          <h3 className="text-sm font-semibold text-yellow-800">📋 Configuración requerida:</h3>
          <ol className="mt-2 text-xs text-yellow-700 space-y-1">
            <li>1. Habilitar verificación en 2 pasos en Gmail</li>
            <li>2. Generar contraseña de aplicación</li>
            <li>3. Configurar variables en .env</li>
            <li>4. Probar con este formulario</li>
          </ol>
        </div>

        {/* Volver */}
        <div className="mt-6 text-center">
          <a
            href="/"
            className="text-blue-500 hover:text-blue-700 text-sm underline"
          >
            ← Volver al inicio
          </a>
        </div>
      </div>
    </div>
  );
}
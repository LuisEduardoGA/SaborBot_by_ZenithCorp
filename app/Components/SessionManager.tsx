// components/SessionManager.tsx
"use client";

import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';

export default function SessionManager() {
  const { isLoggedIn, updateActivity } = useAuth();
  const [showExpirationWarning, setShowExpirationWarning] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;

    const checkTokenExpiration = () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        const currentTime = Date.now() / 1000;
        const timeLeft = payload.exp - currentTime;
        
        // Si quedan menos de 5 minutos, mostrar aviso informativo
        if (timeLeft > 0 && timeLeft < 300 && !showExpirationWarning) {
          setShowExpirationWarning(true);
        }
      } catch (error) {
        console.error("Error al verificar token:", error);
      }
    };

    // Verificar cada 5 segundos (para pruebas)
    const interval = setInterval(checkTokenExpiration, 5000);
    
    return () => clearInterval(interval);
  }, [isLoggedIn, showExpirationWarning]);

  // Configurar listeners para detectar interacción del usuario
  useEffect(() => {
    if (!showExpirationWarning) return;

    // Función para cerrar el modal y renovar sesión
    const handleInteraction = () => {
      setShowExpirationWarning(false);
      // La actividad ya renovará automáticamente la sesión gracias al hook useAuth
      updateActivity();
      
      // Mostrar notificación de éxito
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-[100]';
      notification.textContent = '✅ Sesión renovada automáticamente';
      document.body.appendChild(notification);
      
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 3000);
    };

    const events = [
      'mousedown', 'mousemove', 'keypress', 'scroll', 
      'touchstart', 'click', 'keydown'
    ];

    events.forEach(event => {
      document.addEventListener(event, handleInteraction, true);
    });

    // Auto-cerrar después de 10 segundos si no hay interacción
    const autoCloseTimer = setTimeout(() => {
      setShowExpirationWarning(false);
    }, 10000);

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleInteraction, true);
      });
      clearTimeout(autoCloseTimer);
    };
  }, [showExpirationWarning, updateActivity]);

  if (!showExpirationWarning) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] animate-in slide-in-from-right-full duration-300">
      <div className="bg-white rounded-lg p-4 max-w-sm shadow-2xl border-2 border-orange-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <i className="bi bi-exclamation-triangle text-orange-500 text-lg"></i>
          </div>
          
          <div className="flex-1">
            <h3 className="text-sm font-bold text-gray-800 mb-1">
              ⚠️ Sesión por expirar
            </h3>
            
            <p className="text-xs text-gray-600 mb-3">
              Tu sesión expirará en menos de 5 minutos.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-md p-2 mb-3">
              <p className="text-xs text-blue-800">
                <i className="bi bi-info-circle mr-1"></i>
                <strong>Interactúa</strong> con la página para renovar automáticamente.
              </p>
            </div>
            
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <i className="bi bi-clock"></i>
              <span>Se cierra en 10s</span>
            </div>
          </div>
          
          <button 
            onClick={() => setShowExpirationWarning(false)}
            className="text-gray-400 hover:text-gray-600 ml-2 text-lg leading-none"
            title="Cerrar aviso"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
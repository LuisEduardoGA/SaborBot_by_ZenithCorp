// components/SessionTimer.tsx
"use client";

import { useState, useEffect } from 'react';

interface SessionTimerProps {
  className?: string;
}

export default function SessionTimer({ className = "" }: SessionTimerProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setIsVisible(false);
        return;
      }

      try {
        // Decodificar JWT para obtener la expiración
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        const currentTime = Date.now() / 1000;
        const expirationTime = payload.exp;
        
        if (expirationTime && expirationTime > currentTime) {
          const timeLeftSeconds = expirationTime - currentTime;
          const minutes = Math.floor(timeLeftSeconds / 60);
          const seconds = Math.floor(timeLeftSeconds % 60);
          
          // Mostrar solo si queda menos de 1 minuto (para pruebas)
          if (minutes < 1) {
            setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
            setIsVisible(true);
          } else {
            setIsVisible(false);
          }
        } else {
          setIsVisible(false);
        }
      } catch (error) {
        setIsVisible(false);
      }
    };

    // Actualizar cada segundo
    const interval = setInterval(updateTimer, 1000);
    updateTimer(); // Ejecutar inmediatamente

    // Escuchar cambios en localStorage para cuando se actualice el token
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        updateTimer(); // Actualizar inmediatamente cuando cambie el token
      }
    };

    // Escuchar también eventos personalizados para actualizaciones del mismo tab
    const handleTokenUpdate = () => {
      updateTimer();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('tokenUpdated', handleTokenUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('tokenUpdated', handleTokenUpdate);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className={`flex items-center gap-2 text-[length:var(--topnav-text)] ${className}`}>
      <i className="bi bi-clock text-white"></i>
      <span className="text-white hover:underline cursor-default">
        Sesión: {timeLeft}
      </span>
    </div>
  );
}
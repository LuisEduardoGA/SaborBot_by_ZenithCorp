// hooks/useAuth.ts
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface Usuario {
  id_usuario: number;
  nombre: string;
  email: string;
}

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authKey, setAuthKey] = useState(0); // Para forzar re-renders
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Tiempo de inactividad en milisegundos (20 minutos)
  const INACTIVITY_TIME = 20 * 60 * 1000;

  // Función para cerrar sesión
  const logout = useCallback((showConfirm = false) => {
    if (showConfirm) {
      const confirmLogout = window.confirm("¿Seguro que deseas cerrar sesión?");
      if (!confirmLogout) return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("lastActivity");
    setIsLoggedIn(false);
    setUsuario(null);
    setAuthKey(prev => prev + 1); // Forzar re-render
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    // Disparar evento para actualizar componentes
    window.dispatchEvent(new Event('authStateChanged'));
    
    router.push("/");
  }, [router]);

  // Función para verificar si el token ha expirado
  const checkTokenExpiration = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) return false;

    try {
      // Decodificar el JWT para verificar la expiración
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const payload = JSON.parse(jsonPayload);
      const currentTime = Date.now() / 1000;
      
      // Si el token ha expirado
      if (payload.exp && payload.exp < currentTime) {
        alert("Tu sesión ha expirado. Por favor, inicia sesión nuevamente.");
        logout();
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("Error al verificar token:", error);
      logout();
      return false;
    }
  }, [logout]);

  // Función para actualizar la actividad del usuario
  const updateActivity = useCallback(async () => {
    const now = Date.now();
    localStorage.setItem("lastActivity", now.toString());
    
    // Limpiar timeout anterior
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Verificar si el token necesita renovación (si quedan menos de 90 segundos)
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        const currentTime = Date.now() / 1000;
        const timeLeft = payload.exp - currentTime;
        
        // Si quedan menos de 90 segundos, renovar automáticamente
        if (timeLeft > 0 && timeLeft < 90) {
          try {
            const response = await fetch('/api/refresh-token', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ token }),
            });

            const data = await response.json();

            if (response.ok) {
              // Actualizar token y usuario
              localStorage.setItem("token", data.token);
              localStorage.setItem("usuario", JSON.stringify(data.usuario));
              
              // Disparar evento para que el timer se actualice
              window.dispatchEvent(new Event('tokenUpdated'));
            }
          } catch (error) {
            console.error('Error al renovar token automáticamente:', error);
          }
        }
      } catch (error) {
        console.error('Error al verificar token para renovación:', error);
      }
    }
    
    // Configurar nuevo timeout para inactividad
    timeoutRef.current = setTimeout(() => {
      logout();
    }, INACTIVITY_TIME);
  }, [logout, INACTIVITY_TIME]);

  // Función para verificar inactividad
  const checkInactivity = useCallback(() => {
    const lastActivity = localStorage.getItem("lastActivity");
    if (!lastActivity) return;
    
    const timeSinceLastActivity = Date.now() - parseInt(lastActivity);
    
    if (timeSinceLastActivity >= INACTIVITY_TIME) {
      logout();
    }
  }, [logout, INACTIVITY_TIME]);

  // Función para verificar y actualizar el estado de autenticación
  const checkAuthState = useCallback(() => {
    const token = localStorage.getItem("token");
    const usuarioData = localStorage.getItem("usuario");
    
    if (token && usuarioData) {
      // Verificar si el token no ha expirado
      if (checkTokenExpiration()) {
        setIsLoggedIn(true);
        setUsuario(JSON.parse(usuarioData));
        setAuthKey(prev => prev + 1); // Forzar re-render
        return true;
      } else {
        // Token expirado, limpiar estado
        setIsLoggedIn(false);
        setUsuario(null);
        setAuthKey(prev => prev + 1); // Forzar re-render
        return false;
      }
    } else {
      // No hay token o usuario, limpiar estado
      setIsLoggedIn(false);
      setUsuario(null);
      setAuthKey(prev => prev + 1); // Forzar re-render
      return false;
    }
  }, [checkTokenExpiration]);

  // Inicializar autenticación
  useEffect(() => {
    checkAuthState();
    setIsLoading(false);
    
    // Escuchar cambios en localStorage para actualizaciones del mismo tab
    const handleAuthUpdate = () => {
      checkAuthState();
    };

    window.addEventListener('authStateChanged', handleAuthUpdate);

    return () => {
      window.removeEventListener('authStateChanged', handleAuthUpdate);
    };
  }, [checkAuthState]);

  // Configurar listeners de actividad
  useEffect(() => {
    if (!isLoggedIn) return;

    const events = [
      'mousedown', 'mousemove', 'keypress', 'scroll', 
      'touchstart', 'click', 'keydown'
    ];

    const activityHandler = () => {
      if (isLoggedIn) {
        updateActivity();
      }
    };

    // Agregar listeners
    events.forEach(event => {
      document.addEventListener(event, activityHandler, true);
    });

    // Verificar inactividad periódicamente (para pruebas)
    const inactivityInterval = setInterval(checkInactivity, 10000); // Cada 10 segundos

    // Verificar expiración del token periódicamente (para pruebas)
    const tokenInterval = setInterval(checkTokenExpiration, 5000); // Cada 5 segundos

    return () => {
      // Limpiar listeners
      events.forEach(event => {
        document.removeEventListener(event, activityHandler, true);
      });
      
      clearInterval(inactivityInterval);
      clearInterval(tokenInterval);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isLoggedIn, updateActivity, checkInactivity, checkTokenExpiration]);

  // Función para iniciar sesión
  const login = useCallback((token: string, userData: Usuario) => {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(userData));
    setIsLoggedIn(true);
    setUsuario(userData);
    setAuthKey(prev => prev + 1); // Forzar re-render
    updateActivity();
    
    // Disparar eventos para actualizaciones
    window.dispatchEvent(new Event('tokenUpdated'));
    window.dispatchEvent(new Event('authStateChanged'));
  }, [updateActivity]);

  return {
    isLoggedIn,
    usuario,
    isLoading,
    login,
    logout,
    updateActivity,
  };
}
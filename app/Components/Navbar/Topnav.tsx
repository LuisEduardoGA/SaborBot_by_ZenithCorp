"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Topnav() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Detectar si existe un token (usuario autenticado)
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    const confirmLogout = window.confirm("¿Seguro que deseas cerrar sesión?");
    if (confirmLogout) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      setIsLoggedIn(false);
      window.location.href = "/";
    }
  };

  return (
    <div className="w-full bg-[var(--prim-color)] text-white">
      <div className="mx-auto flex items-center justify-end gap-4 py-[var(--topnav-py)] px-[var(--page-x)] text-[length:var(--topnav-text)]">
        <span aria-hidden className="h-4 w-px bg-white/40" />

        {/* 👤 Si NO ha iniciado sesión */}
        {!isLoggedIn ? (
          <Link
            href="/UI-Components/Pages/login"
            className="hover:underline cursor-pointer"
          >
            Iniciar sesión
          </Link>
        ) : (
          <>
            {/* ✅ Si ha iniciado sesión: mostrar Cuenta y Cerrar sesión */}
            <Link
              href="/UI-Components/Pages/edit_account"
              className="hover:underline cursor-pointer"
              title="Ver y actualizar datos de tu cuenta"
            >
              Cuenta
            </Link>

            <span aria-hidden className="h-4 w-px bg-white/40" />

            <button
              onClick={handleLogout}
              className="hover:underline cursor-pointer bg-transparent border-none text-white"
            >
              Cerrar sesión
            </button>
          </>
        )}
      </div>
    </div>
  );
}

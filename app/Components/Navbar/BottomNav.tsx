"use client";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type NavLink = { label: string; href: string };

export default function BottomNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFixed, setIsFixed] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const pathname = usePathname();

  // Detectar sesión activa
  useEffect(() => {
    const checkAuthState = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
    };

    // Verificar al cargar
    checkAuthState();

    // Escuchar cambios de autenticación
    window.addEventListener('authStateChanged', checkAuthState);
    window.addEventListener('storage', checkAuthState);

    return () => {
      window.removeEventListener('authStateChanged', checkAuthState);
      window.removeEventListener('storage', checkAuthState);
    };
  }, []);

  // Cambiar menú según estado de sesión
  const NavLinks: NavLink[] = isLoggedIn
    ? [
        { label: "Inicio", href: "/" },
        { label: "Recetas", href: "/UI-Components/Shop" },
        { label: "Favoritos", href: "/UI-Components/Pages/wishlist" },
        { label: "Menú Semanal", href: "/UI-Components/Pages/weekly-menu" },
        { label: "ChatBot", href: "/UI-Components/ChatBot_Big" },
      ]
    : [
        { label: "Inicio", href: "/" },
        { label: "Recetas", href: "/UI-Components/Shop" },
        { label: "Favoritos", href: "/UI-Components/Pages/wishlist" },
        { label: "Cuenta", href: "/UI-Components/Pages/account" },
      ];

  // Efecto scroll para navbar fija
  useEffect(() => {
    const onScroll = () => setIsFixed(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]);

  return (
    <div
      className={`w-full bg-white shadow-sm transition-all duration-500 ${
        isFixed ? "fixed top-0 left-0 z-[60]" : "relative z-[40]"
      }`}
    >
      {/* Barra principal */}
      <div className="flex items-center justify-between px-[var(--page-x)] text-gray-700 py-2 lg:py-0">
        {/* Logo fijo (desktop) */}
        <Link
          href="/"
          className={`Merienda text-black hidden ${
            isFixed ? "lg:flex text-2xl font-bold" : "hidden"
          }`}
          aria-label="Inicio"
        >
          Sabor<span className="text-[var(--prim-color)]">Bot</span>
        </Link>

        {/* Menú Desktop */}
        <nav
          className={`hidden lg:flex items-center gap-7 ${
            isFixed ? "text-sm" : "text-base"
          }`}
        >
          {NavLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`py-4 inline-block hover:text-[var(--prim-color)] ${
                isActive(link.href)
                  ? "text-[var(--prim-color)] font-semibold"
                  : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Botón llamar (desktop) */}
        <a
          href="tel:+91112223445"
          className="nav-button cursor-pointer font-bold bg-[var(--prim-color)] text-white px-4 py-2 rounded-md hidden lg:flex items-center gap-2"
        >
          <i className="bi bi-telephone text-lg"></i>
          91+ 112 223 445
        </a>

        {/* Header móvil */}
        <div className="lg:hidden flex items-center justify-between w-full">
          {/* Botón hamburguesa */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Abrir menú"
            className="text-2xl px-2 py-1"
          >
            <i className={mobileMenuOpen ? "bi bi-x" : "bi bi-list"} />
          </button>

          {/* Botón teléfono móvil */}
          <a
            href="tel:+91112223445"
            aria-label="Llamar"
            className="bg-[var(--prim-color)] text-white p-2 rounded-md"
          >
            <i className="bi bi-telephone text-lg"></i>
          </a>
        </div>
      </div>

      {/* Menú móvil */}
      {mobileMenuOpen && (
        <div className="overflow-hidden transition-all duration-300 lg:hidden border-t">
          <nav className="flex flex-col px-[4%] py-2 space-y-1 text-[14px]">
            {NavLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-md hover:bg-gray-100 ${
                  isActive(link.href)
                    ? "text-[var(--prim-color)] font-semibold"
                    : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}

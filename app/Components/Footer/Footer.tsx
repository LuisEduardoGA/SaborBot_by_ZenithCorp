"use client";
import Link from "next/link";
import "bootstrap-icons/font/bootstrap-icons.css";
import Image from "next/image";
import { useEffect, useState } from "react";

import StoreImg1 from "@/public/store-img1.png";
import StoreImg2 from "@/public/store-img2.png";

export default function Footer() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Verifica si el usuario tiene sesión iniciada
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  return (
    <>
      {/* FOOTER PRINCIPAL */}
      <footer className="px-[6%] lg:px-[10%] py-12">
        <div className="mx-auto w-full max-w-[1300px]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-16 items-start text-gray-700">
            
            {/* 1️⃣ Marca y contacto */}
            <div className="flex flex-col items-start lg:items-center text-left w-full max-w-[350px] mx-auto">
              <div>
                <Link href="/" className="text-3xl font-bold Merienda text-black">
                  Sabor<span className="text-[var(--prim-color)]">Bot</span>
                </Link>

                <p className="my-3 leading-relaxed text-[clamp(0.9rem,0.85rem+0.3vw,1rem)]">
                  Recetas y asistentes de cocina para inspirarte cada día. Proyecto de ZenithCorp.
                </p>

                <div className="flex flex-col gap-3 mt-4 text-[clamp(0.9rem,0.85rem+0.2vw,1rem)]">
                  <p className="flex items-center">
                    <i className="bi bi-geo-alt-fill inline-flex w-9 h-9 justify-center items-center mr-3 text-white bg-[var(--prim-color)] rounded-full" />
                    CDMX, México
                  </p>
                  <p className="flex items-center">
                    <i className="bi bi-telephone inline-flex w-9 h-9 justify-center items-center mr-3 text-white bg-[var(--prim-color)] rounded-full" />
                    +52 55 0000 0000
                  </p>
                  <p className="flex items-center">
                    <i className="bi bi-envelope inline-flex w-9 h-9 justify-center items-center mr-3 text-white bg-[var(--prim-color)] rounded-full" />
                    contacto@saborbot.dev
                  </p>
                </div>
              </div>
            </div>

            {/* 2️⃣ Navegación */}
            <div className="flex flex-col items-start lg:items-center text-left w-full max-w-[350px] mx-auto">
              <div>
                <h2 className="Unbounded text-[20px] mb-3 font-semibold">Navegación</h2>

                <ul className="space-y-1">
                  <li>
                    <Link
                      href="/"
                      className="block text-[16px] leading-7 hover:text-[var(--prim-color)] hover:ps-2 transition-all"
                    >
                      Inicio
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/UI-Components/Shop"
                      className="block text-[16px] leading-7 hover:text-[var(--prim-color)] hover:ps-2 transition-all"
                    >
                      Recetas
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/UI-Components/Pages/wishlist"
                      className="block text-[16px] leading-7 hover:text-[var(--prim-color)] hover:ps-2 transition-all"
                    >
                      Favoritos
                    </Link>
                  </li>

                  {/* ✅ Mostrar ruta dinámica según sesión */}
                  <li>
                    <Link
                      href={
                        isLoggedIn
                          ? "/UI-Components/Pages/edit_account"
                          : "/UI-Components/Pages/account"
                      }
                      className="block text-[16px] leading-7 hover:text-[var(--prim-color)] hover:ps-2 transition-all"
                    >
                      Cuenta
                    </Link>
                  </li>

                  {/* 💬 Chatbot solo visible cuando hay sesión */}
                  {isLoggedIn && (
                    <li>
                      <Link
                        href="/UI-Components/ChatBot_Big"
                        className="block text-[16px] leading-7 hover:text-[var(--prim-color)] hover:ps-2 transition-all"
                      >
                        Chatbot
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* 3️⃣ Apps y redes */}
            <div className="flex flex-col items-start lg:items-center text-left w-full max-w-[350px] mx-auto">
              <div>
                <h2 className="Unbounded text-[20px] mb-3 font-semibold">SaborBot en tu mano</h2>
                <p className="my-3 text-[15px] leading-relaxed">
                  Próximamente en tiendas.
                </p>

                <div className="flex items-center gap-3">
                  <Image src={StoreImg1} alt="App Store" width={110} height={40} />
                  <Image src={StoreImg2} alt="Google Play" width={110} height={40} />
                </div>

                <div className="flex gap-3 mt-5">
                  {["facebook", "twitter", "linkedin", "youtube"].map((icon) => (
                    <i
                      key={icon}
                      className={`bi bi-${icon} px-3 py-2 rounded-full bg-black text-white hover:bg-[var(--prim-color)] transition-all cursor-pointer`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* FOOTER INFERIOR */}
      <div className="px-[6%] lg:px-[10%] py-5 bg-[var(--prim-light)]">
        <div className="mx-auto w-full max-w-[1300px] flex justify-center">
          <p className="text-[clamp(0.9rem,0.85rem+0.2vw,1rem)] text-center">
            ©2025. Todos los derechos reservados —{" "}
            <span className="font-semibold">SaborBot</span> por ZenithCorp
          </p>
        </div>
      </div>
    </>
  );
}

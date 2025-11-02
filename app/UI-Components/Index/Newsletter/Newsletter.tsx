"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Image from "next/image";
import newsletter from "@/public/newsletter-img.png";


export default function Newsletter() {

  return (
    <>
      <div className="px-[8%] lg:px-[12%] py-10">
        <div className="p-10 newsletter-wrap text-white rounded-2xl flex flex-col lg:flex-row justify-between items-center gap-5">
          <div className="w-full lg:w-1/2">
            <h1 className="Unbounded text-2xl lg:text-4xl">
              No te pierdas nuevas recetas
            </h1>
            <h3 className="text-sm lg:text-xl my-2 Unbounded">
              PRUEBALO AHORA
            </h3>
            <p className="mt-2 text-white/90 text-sm">
              Recibe ideas, tips y selecciones del recetario mexicano directo en tu bandeja.
            </p>
          </div>
          <div className="w-full lg:w-1/2">
            <Image src={newsletter} alt="newsletter" />
          </div>
        </div>
      </div>
    </>
  );
}

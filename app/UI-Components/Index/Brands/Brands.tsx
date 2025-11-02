"use client";
import "bootstrap-icons/font/bootstrap-icons.css";
import Image from "next/image";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

import brand1 from "@/public/brand-img1.png";
import brand2 from "@/public/brand-img2.png";
import brand3 from "@/public/brand-img3.png";
import brand4 from "@/public/brand-img4.png";
import brand5 from "@/public/brand-img5.png";
import brand6 from "@/public/brand-img6.png";
import brand7 from "@/public/brand-img7.png";
import brand8 from "@/public/brand-img8.png";

const brands = [
  { img: brand1, name: "Yucatán" },
  { img: brand2, name: "Coahuila" },
  { img: brand3, name: "Jalisco" },
  { img: brand4, name: "CDMX" },
  { img: brand5, name: "Oaxaca" },
  { img: brand6, name: "Veracruz" },
  { img: brand7, name: "Michoacán" },
  { img: brand8, name: "Edo. Méx" },
];

export default function Brands() {
  return (
    <div className="px-[8%] lg:px-[12%] py-10">
      <div className="bg-[var(--prim-light)] p-3 rounded-2xl">
        <div className="title my-10 w-full flex flex-col justify-center items-center gap-3 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl Unbounded text-[var(--prim-color)] regional-title">
            Cocinas regionales
          </h2>
          <p className="text-neutral-600 text-center px-4">
            Inspirado en los sabores típicos de la República Mexicana{" "}
          </p>
        </div>

        <div className="w-full mt-5">
          <Swiper
            slidesPerView={7}
            spaceBetween={10}
            loop
            modules={[Autoplay]}
            autoplay={{ delay: 2000 }}
            speed={1500}
            breakpoints={{
              1200: { slidesPerView: 7 },
              991: { slidesPerView: 4 },
              767: { slidesPerView: 3 },
              575: { slidesPerView: 3 },
              0: { slidesPerView: 3 },
            }}
          >
            {brands.map((b, i) => (
              <SwiperSlide key={i}>
                <div className="flex flex-col items-center gap-2">
                  <div className="brand-logo-wrapper">
                    <Image
                      src={b.img}
                      alt={b.name}
                      fill
                      className="object-contain transition-all duration-300"
                    />
                  </div>
                  <span className="text-sm text-neutral-700 text-center">{b.name}</span>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
}

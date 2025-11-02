import Image, { StaticImageData } from "next/image";

import promotionBanner1 from "@/public/promotional-banner-img1.png";
import promotionBanner2 from "@/public/promotional-banner-img2.png";
import promotionBanner3 from "@/public/promotional-banner-img3.png";
import promotionBanner4 from "@/public/promotional-banner-img4.png";

type BannerType = {
    image: StaticImageData;
    heading: string;
};

const banners: BannerType[] = [
    { image: promotionBanner1, heading: "Recetas\nSaludables" },
    { image: promotionBanner2, heading: "Cocina\nCasera" },
    { image: promotionBanner3, heading: "Lacteos y\nlegumbres" },
    { image: promotionBanner4, heading: "Frutas\nFrescas" },
];

export default function Banners() {
    return (
        <div className="px-[8%] lg:px[12%] py-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {banners.map((banner, index) => (
                    <div key={index} className="relative">
                        <Image
                            src={banner.image}
                            alt={`Banner ${index + 1}`}
                            className="w-full"
                        />

                        <div className="banner-content absolute bottom-[5%] left-[5%]">
                            <h2 className="Merienda font-bold text-3xl leading-11 whitespace-pre-line">
                                {banner.heading}
                            </h2>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

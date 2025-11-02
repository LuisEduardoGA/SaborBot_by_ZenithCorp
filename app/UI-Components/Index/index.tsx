import Hero from "./Header/Hero";
import Category from "./Categories/Category";
import Banners from "./Promotion-Banner/Banners";
import Deals from "./Deals/Deals";
import HotDeals from "./Hot-Deals/HotDeals";
import Vendors from "./Vendors/Vendors";
import BestSales from "./BestSales/BestSales";
import ShortProducts from "./Short-Products/Products";
import Brands from "./Brands/Brands";
import Benefits from "./Benefits/Benefits";
import Newsletter from "./Newsletter/Newsletter";

export default function Index(){
    return(
        <>
            <Hero />
            <Category />
            <Banners />
            <Deals />
            <HotDeals />
            <Vendors />
            <BestSales />
            <ShortProducts />
            <Brands />
            <Benefits/>
            <Newsletter/>
        </>
    )
}
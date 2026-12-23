import Navbar from "@/components/shared/Navbar";

import HeroSection from "@/components/home/HeroSection";

import FeaturedListings from "@/components/home/FeaturedListings";
import PopularCategories from "@/components/home/PopularCategories";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import StartSellingCta from "@/components/home/StartSellingCta";
import HowItWorks from "@/components/home/HowItWorks";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
    
        <FeaturedListings />
        <HowItWorks/>
    <PopularCategories/>
    <WhyChooseUs/>
    <StartSellingCta/>
      </main>
    
    </div>
  );
}
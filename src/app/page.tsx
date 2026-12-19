import Navbar from "@/components/shared/Navbar";

import HeroSection from "@/components/home/HeroSection";

import FeaturedListings from "@/components/home/FeaturedListings";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
    
        <FeaturedListings />
    
    
      </main>
    
    </div>
  );
}
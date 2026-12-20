import RestaurantShowcaseSection from "@/components/about/RestaurantShowcaseSection";
import SmoothScroll from "@/components/common/SmoothScroll";
import ContactSection from "@/components/contact/ContactSection";
import GallerySection from "@/components/gallery/GallerySection";
import HeroSection from "@/components/hero/HeroSection";
import MenuSection from "@/components/menu/MenuSection";

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-[#380002]">
      <SmoothScroll />
      <HeroSection />
      <MenuSection />
      <GallerySection />
      <RestaurantShowcaseSection />
      <ContactSection />
    </main>
  );
}

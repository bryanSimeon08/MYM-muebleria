import { Navbar } from "@/components/site/navbar";
import { Hero } from "@/components/site/hero";
import { CategoryIcons } from "@/components/site/category-icons";
import { AboutSection } from "@/components/site/about-section";
import { ProductsSection } from "@/components/site/products-section";
import { ClientsAlliesSection } from "@/components/site/clients-allies-section";
import { SiteFooter } from "@/components/site/footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <CategoryIcons />
        <AboutSection />
        <ProductsSection />
        <ClientsAlliesSection />
      </main>
      <SiteFooter />
    </>
  );
}

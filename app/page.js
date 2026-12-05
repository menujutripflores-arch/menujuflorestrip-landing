import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TripCards from "@/components/TripCards";
import Reviews from "@/components/Reviews";
import Team from "@/components/Team";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import BackgroundMusic from "@/components/BackgroundMusic";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <TripCards />
      <Reviews />
      <Team />
      <FAQ />
      <Footer />
      <BackgroundMusic />
    </main>
  );
}

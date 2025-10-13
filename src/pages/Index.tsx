import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import DiceRoller from "@/components/DiceRoller";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
      <HeroSection />
      <FeaturesSection />
      <DiceRoller />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

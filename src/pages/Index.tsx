import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import CharacterSheet from "@/components/CharacterSheet";
import DiceRoller from "@/components/DiceRoller";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <FeaturesSection />
      <CharacterSheet />
      <DiceRoller />
      <Footer />
    </main>
  );
};

export default Index;

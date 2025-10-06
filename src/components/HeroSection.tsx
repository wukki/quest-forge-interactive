import { Button } from "@/components/ui/button";
import { Scroll, Dices, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import heroBackground from "@/assets/hero-background.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBackground})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          {/* Animated Icons */}
          <div className="flex justify-center gap-6 mb-8">
            <div className="animate-bounce delay-100">
              <Scroll className="w-12 h-12 text-primary" />
            </div>
            <div className="animate-bounce delay-300">
              <Dices className="w-12 h-12 text-accent" />
            </div>
            <div className="animate-bounce delay-500">
              <BookOpen className="w-12 h-12 text-primary" />
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Interactive Quest
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Fedezd fel újra a legendás <strong>Kaland, Játék, Kockázat</strong> könyvek világát 
            digitális formában. Irányítsd sorsod, dobj kockával, légy a hős!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Link to="/kalandok">
              <Button variant="hero" size="xl" className="group">
                Kezdd a Kalandot
                <Scroll className="group-hover:rotate-12 transition-transform" />
              </Button>
            </Link>
            <Button variant="heroOutline" size="xl">
              Tudj meg többet
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 pt-12 max-w-2xl mx-auto">
            <div className="space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-primary">100+</div>
              <div className="text-sm text-muted-foreground">Kaland</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-accent">∞</div>
              <div className="text-sm text-muted-foreground">Lehetőség</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-primary">1</div>
              <div className="text-sm text-muted-foreground">Hős: TE</div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;

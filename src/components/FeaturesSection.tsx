import { BookMarked, Dices, Save, Trophy, Users, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: BookMarked,
    title: "Digitális Könyvtár",
    description: "Klasszikus KJK könyvek és új, exkluzív kalandok egy helyen. Válassz a százak közül!",
  },
  {
    icon: Dices,
    title: "Automatizált Játékmenet",
    description: "A rendszer kezeli a karakterlapodat, kockadobásokat és a szabályokat. Te csak döntesz!",
  },
  {
    icon: Save,
    title: "Mentés & Folytatás",
    description: "Állítsd meg a kalandot bármikor. A haladásod automatikusan mentésre kerül.",
  },
  {
    icon: Trophy,
    title: "Kihívások & Ranglisták",
    description: "Versenyezz más kalandorokkal, szerezz achievement-eket és légy a legjobb!",
  },
  {
    icon: Users,
    title: "Közösségi Funkciók",
    description: "Oszd meg a kalandjaidat, értékeld mások történeteit, csatlakozz a közösséghez.",
  },
  {
    icon: Sparkles,
    title: "Story Builder",
    description: "Készíts saját interaktív történeteket egyszerű eszközeinkkel. Légy te a mesélő!",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-24 px-4 bg-gradient-to-b from-background via-muted/20 to-background">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Miért válaszd az{" "}
            <span className="text-primary">Interactive Quest</span>-et?
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Modern technológia találkozik a klasszikus kalandjáték élménnyel
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-border/50 bg-card/80 backdrop-blur-sm"
              style={{
                animationDelay: `${index * 100}ms`,
              }}
            >
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

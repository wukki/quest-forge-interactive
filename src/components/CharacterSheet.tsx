import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sword, Shield, Heart, Zap } from "lucide-react";

const CharacterSheet = () => {
  return (
    <section className="py-24 px-4">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Karaktered, <span className="text-primary">Digitalizálva</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Automatikus karakterlap kezelés, valós idejű statisztikák
          </p>
        </div>

        <Card className="p-8 shadow-2xl border-2 border-border/50 bg-card/95 backdrop-blur">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Character Info */}
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold mb-2">Kalandor Neve</h3>
                <Badge variant="secondary" className="text-sm">
                  Tapasztalt Harcos
                </Badge>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-destructive" />
                      <span className="font-semibold">Életerő</span>
                    </div>
                    <span className="text-sm font-bold">18 / 24</span>
                  </div>
                  <Progress value={75} className="h-3" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-accent" />
                      <span className="font-semibold">Ügyesség</span>
                    </div>
                    <span className="text-sm font-bold">12</span>
                  </div>
                  <Progress value={100} className="h-3" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-primary" />
                      <span className="font-semibold">Szerencse</span>
                    </div>
                    <span className="text-sm font-bold">8 / 10</span>
                  </div>
                  <Progress value={80} className="h-3" />
                </div>
              </div>
            </div>

            {/* Inventory */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold">Felszerelés</h3>
              <div className="space-y-3">
                {[
                  { name: "Acélkard", icon: Sword, rarity: "Ritka" },
                  { name: "Bőrpáncél", icon: Shield, rarity: "Gyakori" },
                  { name: "Gyógyitalok", icon: Heart, rarity: "Gyakori" },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                        <item.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.rarity}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground">
                  <strong>Aranyak:</strong> 45
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default CharacterSheet;

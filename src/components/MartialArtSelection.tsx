import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface MartialArt {
  id?: string;
  name: string;
  description: string;
  skillBonus?: number;
  luckBonus?: number;
  healthBonus?: number;
  items?: string[];
}

interface MartialArtSelectionProps {
  martialArts: MartialArt[];
  onSelect: (martialArt: MartialArt) => void;
}

const MartialArtSelection = ({ martialArts, onSelect }: MartialArtSelectionProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Navbar />
      
      <main className="flex-1 py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <Card className="p-8">
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold">Válassz Harci Tudományt</h1>
                <p className="text-muted-foreground">
                  Mint szamuráj, egy különleges harci tudományban vagy jártas. 
                  Válaszd ki, melyik művészethez értesz legjobban!
                </p>
              </div>

              <div className="grid gap-4">
                {martialArts.map((art) => (
                  <Card 
                    key={art.id} 
                    className="p-6 hover:border-primary transition-colors cursor-pointer"
                    onClick={() => onSelect(art)}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg mb-2">{art.name}</h3>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {art.description}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          Választ
                        </Button>
                      </div>

                      {/* Bonus indicators */}
                      <div className="flex flex-wrap gap-2">
                        {art.skillBonus && art.skillBonus > 0 && (
                          <Badge variant="secondary">
                            Ügyesség: +{art.skillBonus}
                          </Badge>
                        )}
                        {art.luckBonus && art.luckBonus > 0 && (
                          <Badge variant="secondary">
                            Szerencse: +{art.luckBonus}
                          </Badge>
                        )}
                        {art.healthBonus && art.healthBonus > 0 && (
                          <Badge variant="secondary">
                            Életerő: +{art.healthBonus}
                          </Badge>
                        )}
                        {art.items && art.items.length > 0 && (
                          <Badge variant="secondary">
                            Tárgyak: {art.items.join(", ")}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MartialArtSelection;

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dices, Heart, Shield, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const CharacterCreationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [adventure, setAdventure] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [stats, setStats] = useState<{
    skill: number | null;
    health: number | null;
    luck: number | null;
  }>({
    skill: null,
    health: null,
    luck: null,
  });

  const [rolling, setRolling] = useState<{
    skill: boolean;
    health: boolean;
    luck: boolean;
  }>({
    skill: false,
    health: false,
    luck: false,
  });

  const [selectedMartialArt, setSelectedMartialArt] = useState<any>(null);
  const [showMartialArts, setShowMartialArts] = useState(false);

  useEffect(() => {
    loadAdventure();
  }, [id]);

  const loadAdventure = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("adventures")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setAdventure(data);
    } catch (error) {
      console.error("Error loading adventure:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült betölteni a kalandot.",
        variant: "destructive",
      });
      navigate("/kalandok");
    } finally {
      setLoading(false);
    }
  };

  const rollDice = (count: number): number => {
    let total = 0;
    for (let i = 0; i < count; i++) {
      total += Math.floor(Math.random() * 6) + 1;
    }
    return total;
  };

  const animateRoll = (
    statName: "skill" | "health" | "luck",
    diceCount: number,
    bonus: number
  ) => {
    setRolling((prev) => ({ ...prev, [statName]: true }));
    
    let count = 0;
    const interval = setInterval(() => {
      const tempValue = rollDice(diceCount) + bonus;
      setStats((prev) => ({ ...prev, [statName]: tempValue }));
      count++;
      
      if (count > 10) {
        clearInterval(interval);
        const finalValue = rollDice(diceCount) + bonus;
        setStats((prev) => ({ ...prev, [statName]: finalValue }));
        setRolling((prev) => ({ ...prev, [statName]: false }));
      }
    }, 100);
  };

  const rollSkill = () => animateRoll("skill", 1, 6);
  const rollHealth = () => animateRoll("health", 2, 12);
  const rollLuck = () => animateRoll("luck", 1, 6);

  const handleStart = async () => {
    if (!stats.skill || !stats.health || !stats.luck) return;

    // Ellenőrizzük van-e martial arts
    const martialArts = adventure?.martial_arts || [];
    if (martialArts.length > 0 && !selectedMartialArt) {
      setShowMartialArts(true);
      return;
    }

    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Hiba",
          description: "Be kell jelentkezned a játékhoz!",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      // Mentés létrehozása vagy frissítése
      const { error } = await supabase
        .from("game_saves")
        .upsert({
          user_id: user.id,
          adventure_id: id,
          health: stats.health,
          skill: stats.skill,
          luck: stats.luck,
          honor: adventure?.starting_honor || 10,
          gold: adventure?.starting_gold || 10,
          provisions: adventure?.starting_provisions || 10,
          inventory: adventure?.starting_inventory || [],
          selected_martial_art: selectedMartialArt?.id || null,
          current_section: 1,
        }, {
          onConflict: 'user_id,adventure_id'
        });

      if (error) throw error;

      toast({
        title: "Siker!",
        description: "Karakter sikeresen elmentve!",
      });

      navigate(`/jatek/${id}`);
    } catch (error) {
      console.error("Error saving character:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült elmenteni a karaktert.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const allStatsRolled = stats.skill !== null && stats.health !== null && stats.luck !== null;
  const martialArts = adventure?.martial_arts || [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Betöltés...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-8 space-y-6">
          {!showMartialArts ? (
            <>
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold">Karakteralkotás</h1>
                <p className="text-muted-foreground">
                  Dobj a kockákkal a karakter tulajdonságainak meghatározásához
                </p>
              </div>

              <div className="space-y-6">
                {/* Ügyesség */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold">ÜGYESSÉG</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Dobj az egyik kockával. Adj 6-ot a dobott számhoz.
                  </p>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      onClick={rollSkill}
                      disabled={rolling.skill}
                      className="flex-1"
                    >
                      <Dices className="w-4 h-4 mr-2" />
                      {rolling.skill ? "Dobás..." : "1D6 + 6"}
                    </Button>
                    {stats.skill !== null && (
                      <div className="text-3xl font-bold text-primary w-20 text-center">
                        {stats.skill}
                      </div>
                    )}
                  </div>
                </div>

                {/* Életerő */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-destructive" />
                    <h3 className="text-lg font-semibold">ÉLETERŐ</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Dobj mindkét kockával, és az eredményhez adjál 12-t.
                  </p>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      onClick={rollHealth}
                      disabled={rolling.health}
                      className="flex-1"
                    >
                      <Dices className="w-4 h-4 mr-2" />
                      {rolling.health ? "Dobás..." : "2D6 + 12"}
                    </Button>
                    {stats.health !== null && (
                      <div className="text-3xl font-bold text-primary w-20 text-center">
                        {stats.health}
                      </div>
                    )}
                  </div>
                </div>

                {/* Szerencse */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-semibold">SZERENCSE</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Egy kockával dobj, és 6-ot adj az eredményhez.
                  </p>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      onClick={rollLuck}
                      disabled={rolling.luck}
                      className="flex-1"
                    >
                      <Dices className="w-4 h-4 mr-2" />
                      {rolling.luck ? "Dobás..." : "1D6 + 6"}
                    </Button>
                    {stats.luck !== null && (
                      <div className="text-3xl font-bold text-primary w-20 text-center">
                        {stats.luck}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t pt-6 space-y-4">
                <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
                  <p className="font-semibold">Fontos tudnivalók:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Az ÜGYESSÉG mutatja kardvívó tudásodat és harckészségedet</li>
                    <li>Az ÉLETERŐ jelzi kondíciódat, akaratod és eltökéltségedet</li>
                    <li>A SZERENCSE mutatja, mennyire vagy szerencsés</li>
                    <li>A pontjaid folyamatosan változhatnak a kaland során</li>
                    <li>Soha nem léphetik túl a kezdeti értéket</li>
                  </ul>
                </div>

                <Button
                  variant="hero"
                  size="xl"
                  onClick={handleStart}
                  disabled={!allStatsRolled || saving}
                  className="w-full"
                >
                  {saving ? "Mentés..." : martialArts.length > 0 ? "Tovább a képesség választáshoz" : "Kaland kezdése"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold">Válassz Harci Tudományt</h1>
                <p className="text-muted-foreground">
                  Mint szamuráj, egy különleges harci tudományban vagy jártas. 
                  Válaszd ki, melyik művészethez értesz legjobban!
                </p>
              </div>

              <div className="grid gap-4">
                {martialArts.map((art, index) => (
                  <Card 
                    key={index} 
                    className="p-6 hover:border-primary transition-colors"
                  >
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-bold text-lg mb-2">{art.name}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {art.description}
                        </p>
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

                      <Button 
                        variant="destructive" 
                        size="lg"
                        className="w-full"
                        onClick={() => {
                          setSelectedMartialArt(art);
                          handleStart();
                        }}
                      >
                        Választ
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default CharacterCreationPage;

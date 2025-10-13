import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Heart,
  Shield,
  Zap,
  Dices,
  BookOpen,
  Save,
  Coins,
  Apple,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import MultipleCombat from "@/components/MultipleCombat";
import CharacterCreation from "@/components/CharacterCreation";
import MartialArtSelection from "@/components/MartialArtSelection";
import { supabase } from "@/integrations/supabase/client";

const GamePlay = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [adventure, setAdventure] = useState<any>(null);
  const [sections, setSections] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [characterCreated, setCharacterCreated] = useState(false);
  const [martialArtSelected, setMartialArtSelected] = useState(false);
  const [selectedMartialArt, setSelectedMartialArt] = useState<any>(null);
  const [arrows, setArrows] = useState<any>(null);
  const [currentSection, setCurrentSection] = useState(1);
  const [playerStats, setPlayerStats] = useState({
    health: 24,
    maxHealth: 24,
    skill: 12,
    luck: 10,
    maxLuck: 10,
    gold: 0,
    provisions: 10,
    honor: 10
  });
  const [inventory, setInventory] = useState<string[]>([]);
  const [diceResult, setDiceResult] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [gameState, setGameState] = useState<Record<string, any>>({});
  const [multipleCombat, setMultipleCombat] = useState<any>(null);
  const [inputAnswers, setInputAnswers] = useState<Record<string, string>>({});

  const currentStory = sections[currentSection];

  // Kaland betöltése az adatbázisból
  useEffect(() => {
    loadAdventure();
  }, [id]);

  const loadAdventure = async () => {
    try {
      setLoading(true);
      
      // Admin státusz ellenőrzése
      const { data: { user } } = await supabase.auth.getUser();
      let adminStatus = false;
      
      if (user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .maybeSingle();
        
        adminStatus = !!roleData;
      }

      // Kaland betöltése
      let adventureQuery = supabase
        .from("adventures")
        .select("*")
        .eq("id", id);

      if (!adminStatus) {
        adventureQuery = adventureQuery.eq("published", true);
      }

      const { data: adventureData, error: adventureError } = await adventureQuery.maybeSingle();
      
      if (adventureError) throw adventureError;
      if (!adventureData) {
        setAdventure(null);
        setLoading(false);
        return;
      }

      setAdventure(adventureData);

      // Szekciók betöltése
      const { data: sectionsData, error: sectionsError } = await supabase
        .from("sections")
        .select(`
          *,
          choices(*),
          enemies(*),
          combat_info(*)
        `)
        .eq("adventure_id", id)
        .order("section_number");

      if (sectionsError) throw sectionsError;

      // Szekciók átrendezése section_number alapján
      const sectionsMap: any = {};
      sectionsData?.forEach((section: any) => {
        sectionsMap[section.section_number] = section;
      });
      
      setSections(sectionsMap);
      
    } catch (error) {
      console.error("Error loading adventure:", error);
      setAdventure(null);
    } finally {
      setLoading(false);
    }
  };

  // Karakter kezdő adatainak betöltése
  useEffect(() => {
    if (adventure && !characterCreated) {
      setPlayerStats({
        health: adventure.starting_health || 24,
        maxHealth: adventure.starting_health || 24,
        skill: adventure.starting_skill || 12,
        luck: adventure.starting_luck || 10,
        maxLuck: adventure.starting_luck || 10,
        gold: adventure.starting_gold || 0,
        provisions: adventure.starting_provisions || 10,
        honor: adventure.starting_honor || 10
      });
      setInventory(adventure.starting_inventory || []);
      setCharacterCreated(true);
    }
  }, [adventure, characterCreated]);

  // Check if current section has combat
  useEffect(() => {
    if (!currentStory) return;
    
    // Ha van enemies tömb a szekcióban
    if (currentStory.enemies && currentStory.enemies.length > 0) {
      const combatInfo = currentStory.combat_info?.[0];
      
      setMultipleCombat({
        enemies: currentStory.enemies,
        onVictory: combatInfo?.on_victory || currentSection + 1,
        onDefeat: combatInfo?.on_defeat || 1
      });
    } else {
      setMultipleCombat(null);
    }
  }, [currentSection, currentStory]);

  const handleMartialArtSelection = (martialArt: any) => {
    setSelectedMartialArt(martialArt);
    
    // Add bonus items to inventory
    if (martialArt.bonus?.inventory) {
      setInventory(prev => [...prev, ...martialArt.bonus.inventory]);
    }
    
    // Set arrows if archery is selected
    if (martialArt.bonus?.arrows) {
      setArrows(martialArt.bonus.arrows);
    }
    
    setMartialArtSelected(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Kaland betöltése...</p>
        </div>
      </div>
    );
  }

  if (!adventure) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Kaland nem található</h1>
          <Button onClick={() => navigate("/kalandok")}>
            Vissza a kalandokhoz
          </Button>
        </div>
      </div>
    );
  }

  const rollDice = () => {
    setIsRolling(true);
    setDiceResult(null);

    let count = 0;
    const interval = setInterval(() => {
      setDiceResult(Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2);
      count++;
      if (count > 10) {
        clearInterval(interval);
        const finalResult = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
        setDiceResult(finalResult);
        setIsRolling(false);
      }
    }, 100);
  };

  const handleChoice = (choice: any) => {
    // Check if input is required and validate
    if (choice.input_required) {
      const userInput = inputAnswers[choice.choice_id]?.trim().toLowerCase();
      const expectedInputs = choice.expected_input
        ?.split(',')
        .map((s: string) => s.trim().toLowerCase()) || [];
      
      if (!userInput || !expectedInputs.includes(userInput)) {
        toast.error("Helytelen válasz! Próbáld újra.");
        // Navigate to failure section if it exists
        if (choice.next_section_on_failure) {
          setCurrentSection(choice.next_section_on_failure);
          setInputAnswers(prev => {
            const newAnswers = { ...prev };
            delete newAnswers[choice.choice_id];
            return newAnswers;
          });
          setDiceResult(null);
        }
        return;
      }
    }

    // Check if required item is present
    if (choice.required_item && !inventory.includes(choice.required_item)) {
      return; // Don't allow selection
    }

    // Check if required gold is present
    if (choice.required_gold && playerStats.gold < choice.required_gold) {
      return; // Don't allow selection
    }

    // Handle test (skill, luck, etc.)
    if (choice.test_type && choice.test_difficulty) {
      const diceRoll = Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6) + 1;
      let playerValue = 0;
      
      switch (choice.test_type.toLowerCase()) {
        case 'ügyesség':
          playerValue = playerStats.skill;
          break;
        case 'szerencse':
          playerValue = playerStats.luck;
          // Reduce luck by 1 when testing luck
          setPlayerStats(prev => ({ ...prev, luck: Math.max(0, prev.luck - 1) }));
          break;
        case 'kitartás':
          playerValue = playerStats.health;
          break;
      }
      
      const success = (playerValue + diceRoll) >= choice.test_difficulty;
      
      if (success) {
        toast.success(`Sikeres ${choice.test_type} próba! (${playerValue} + ${diceRoll} = ${playerValue + diceRoll})`);
      } else {
        toast.error(`Sikertelen ${choice.test_type} próba! (${playerValue} + ${diceRoll} = ${playerValue + diceRoll} < ${choice.test_difficulty})`);
        if (choice.next_section_on_failure) {
          setCurrentSection(choice.next_section_on_failure);
          setDiceResult(null);
          return;
        }
      }
    }

    // Apply stat consequences
    if (choice.consequence_health || choice.consequence_skill || choice.consequence_luck || choice.consequence_honor) {
      setPlayerStats(prev => ({
        ...prev,
        health: Math.max(0, Math.min(prev.health + (choice.consequence_health || 0), prev.maxHealth)),
        skill: Math.max(0, prev.skill + (choice.consequence_skill || 0)),
        luck: Math.max(0, Math.min(prev.luck + (choice.consequence_luck || 0), prev.maxLuck)),
        honor: Math.max(0, prev.honor + (choice.consequence_honor || 0))
      }));
    }

    // Navigate to next section
    setCurrentSection(choice.next_section);

    // Clear input answer for this choice
    setInputAnswers(prev => {
      const newAnswers = { ...prev };
      delete newAnswers[choice.choice_id];
      return newAnswers;
    });

    // Reset dice
    setDiceResult(null);
  };

  const eatProvisions = () => {
    if (playerStats.provisions > 0 && playerStats.health < playerStats.maxHealth) {
      setPlayerStats(prev => ({
        ...prev,
        provisions: prev.provisions - 1,
        health: Math.min(prev.health + 4, prev.maxHealth)
      }));
    }
  };

  // Check if current section has combat
  useEffect(() => {
    if (!currentStory) return;
    
    // Ha van enemies tömb a szekcióban
    if (currentStory.enemies && currentStory.enemies.length > 0) {
      const combatInfo = currentStory.combat_info?.[0];
      
      setMultipleCombat({
        enemies: currentStory.enemies,
        onVictory: combatInfo?.on_victory || currentSection + 1,
        onDefeat: combatInfo?.on_defeat || 1
      });
    } else {
      setMultipleCombat(null);
    }
  }, [currentSection, currentStory]);

  const saveGame = () => {
    const saveData = {
      currentSection,
      playerStats,
      inventory,
      gameState,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(`adventure_${id}_save`, JSON.stringify(saveData));
    // Show toast notification in a real app
    alert("Játék mentve!");
  };

  const handleCharacterCreation = (newStats: {
    health: number;
    maxHealth: number;
    skill: number;
    luck: number;
    maxLuck: number;
  }) => {
    setPlayerStats({ ...newStats, gold: 0, provisions: 10, honor: 10 });
    setCharacterCreated(true);
  };

  // Show martial art selection if character created but martial art not selected
  if (characterCreated && !martialArtSelected && adventure?.martial_arts && adventure.martial_arts.length > 0) {
    return (
      <MartialArtSelection 
        martialArts={adventure.martial_arts}
        onSelect={handleMartialArtSelection}
      />
    );
  }

  if (!currentStory) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Kaland befejezve!</h1>
          <p className="mb-4">Gratulálunk a teljesítményhez!</p>
          <div className="space-x-4">
            <Button onClick={() => navigate("/kalandok")}>
              Új kaland
            </Button>
            <Button variant="outline" onClick={() => {
              setCurrentSection(1);
              setCharacterCreated(false);
              setMartialArtSelected(false);
            }}>
              Újrajátszás
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Navbar />

      <main className="flex-1 py-4 md:py-8 px-3 md:px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-4 gap-4 md:gap-6">
            
            {/* Character Panel */}
            <div className="lg:col-span-1 space-y-4 order-2 lg:order-1">
              <Card className="p-3 md:p-4 lg:sticky lg:top-24">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg">Karakter</h3>
                    <Button size="sm" variant="outline" onClick={saveGame}>
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Stats */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-destructive" />
                          <span className="text-sm font-semibold">Életerő</span>
                        </div>
                        <span className="text-sm font-bold">
                          {playerStats.health}/{playerStats.maxHealth}
                        </span>
                      </div>
                      <Progress 
                        value={(playerStats.health / playerStats.maxHealth) * 100} 
                        className="h-2" 
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-accent" />
                          <span className="text-sm font-semibold">Ügyesség</span>
                        </div>
                        <span className="text-sm font-bold">{playerStats.skill}</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-primary" />
                          <span className="text-sm font-semibold">Szerencse</span>
                        </div>
                        <span className="text-sm font-bold">
                          {playerStats.luck}/{playerStats.maxLuck}
                        </span>
                      </div>
                      <Progress 
                        value={(playerStats.luck / playerStats.maxLuck) * 100} 
                        className="h-2" 
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Apple className="w-4 h-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm font-semibold">Élelmiszer</span>
                      </div>
                      <span className="text-sm font-bold">{playerStats.provisions}</span>
                    </div>

                    {playerStats.gold > 0 && (
                      <div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Coins className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                            <span className="text-sm font-semibold">Arany</span>
                          </div>
                          <span className="text-sm font-bold">{playerStats.gold}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Martial Art Display */}
                  {selectedMartialArt && (
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-2">Harci tudomány</h4>
                      <Badge variant="secondary" className="text-xs">
                        {selectedMartialArt.name}
                      </Badge>
                    </div>
                  )}

                  {/* Arrows Display (for archery) */}
                  {arrows && (
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-2">Nyílvesszők</h4>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span>Fűzlevelű (2 sebzés):</span>
                          <span className="font-bold">{arrows.willow}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Bélfürkésző (3 sebzés):</span>
                          <span className="font-bold">{arrows.piercing}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Páncéltörő (2 sebzés):</span>
                          <span className="font-bold">{arrows.armor}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Süvítő gömb (1 sebzés):</span>
                          <span className="font-bold">{arrows.whistling}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Inventory */}
                  {inventory.length > 0 && (
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-2">Felszerelés</h4>
                      <div className="space-y-1">
                        {inventory.map((item, index) => (
                          <Badge key={index} variant="outline" className="text-xs block">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dice Roller */}
                  <div className="border-t pt-4 space-y-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={rollDice}
                      disabled={isRolling}
                      className="w-full"
                    >
                      <Dices className="w-4 h-4" />
                      {isRolling ? "Dobás..." : "2D6 dobás"}
                    </Button>
                    {diceResult && (
                      <div className="text-center">
                        <span className="text-lg font-bold text-primary">
                          Eredmény: {diceResult}
                        </span>
                      </div>
                    )}
                    
                    {/* Eat Provisions Button */}
                    {!multipleCombat && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={eatProvisions}
                        disabled={playerStats.provisions === 0 || playerStats.health >= playerStats.maxHealth}
                        className="w-full"
                      >
                        Pihenés és evés (+4 Életerő)
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* Story Content */}
            <div className="lg:col-span-3 order-1 lg:order-2">
              <Card className="p-4 md:p-6 lg:p-8">
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/kaland/${id}`)}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span className="hidden sm:inline">Kilépés</span>
                    </Button>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {currentSection}. fejezet
                      </span>
                    </div>
                  </div>

                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    {currentStory?.text?.split('\n').map((paragraph: string, index: number) => (
                      <p key={index} className="mb-4 text-foreground leading-relaxed">
                        {paragraph.trim()}
                      </p>
                    ))}
                  </div>

                  {/* Combat Section - Using MultipleCombat for all battles */}
                  {multipleCombat && (
                    <div className="pt-6 border-t">
                      <MultipleCombat
                        enemies={multipleCombat.enemies}
                        playerStats={playerStats}
                        martialArt={selectedMartialArt}
                        arrows={arrows}
                        onArrowsChange={setArrows}
                        onVictory={() => {
                          setMultipleCombat(null);
                          setCurrentSection(multipleCombat.onVictory);
                        }}
                        onDefeat={() => {
                          setMultipleCombat(null);
                          setCurrentSection(multipleCombat.onDefeat);
                        }}
                        onPlayerDamage={(damage) => {
                          setPlayerStats(prev => ({ ...prev, health: prev.health - damage }));
                        }}
                        onLuckChange={(change) => {
                          setPlayerStats(prev => ({ 
                            ...prev, 
                            luck: Math.max(0, Math.min(prev.luck + change, prev.maxLuck))
                          }));
                        }}
                        onReward={(rewards) => {
                          if (rewards.items.length > 0) {
                            setInventory(prev => [...prev, ...rewards.items]);
                          }
                          if (rewards.gold > 0) {
                            setPlayerStats(prev => ({ ...prev, gold: prev.gold + rewards.gold }));
                          }
                        }}
                      />
                    </div>
                  )}

                  {/* Choices */}
                  {!multipleCombat && currentStory?.choices && currentStory.choices.length > 0 && (
                    <div className="space-y-3 pt-6 border-t">
                      <h3 className="font-semibold text-base md:text-lg">Mit teszel?</h3>
                      {currentStory.choices.map((choice: any, index: number) => {
                        const hasRequiredItem = !choice.required_item || inventory.includes(choice.required_item);
                        const hasRequiredGold = !choice.required_gold || playerStats.gold >= choice.required_gold;
                        const isEnabled = hasRequiredItem && hasRequiredGold;
                        
                        if (choice.input_required) {
                          return (
                            <div key={choice.choice_id} className="border rounded-lg p-4 space-y-3">
                              <div className="flex items-start gap-2">
                                <span className="font-semibold text-primary shrink-0">
                                  {choice.choice_id}.
                                </span>
                                <span className="flex-1">{choice.text}</span>
                              </div>
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Írd be a válaszod..."
                                  value={inputAnswers[choice.choice_id] || ""}
                                  onChange={(e) => setInputAnswers(prev => ({
                                    ...prev,
                                    [choice.choice_id]: e.target.value
                                  }))}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      handleChoice(choice);
                                    }
                                  }}
                                  className="flex-1"
                                />
                                <Button
                                  onClick={() => handleChoice(choice)}
                                  disabled={!inputAnswers[choice.choice_id]?.trim()}
                                >
                                  OK
                                </Button>
                              </div>
                            </div>
                          );
                        }
                        
                        return (
                          <Button
                            key={choice.choice_id}
                            variant={isEnabled ? "outline" : "ghost"}
                            className={`w-full text-left h-auto p-3 md:p-4 justify-start flex-col sm:flex-row items-start sm:items-center gap-2 ${
                              !isEnabled ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            onClick={() => handleChoice(choice)}
                            disabled={!isEnabled}
                          >
                            <div className="flex items-start gap-2 sm:gap-3 flex-1 w-full">
                              <span className="font-semibold text-primary shrink-0">
                                {choice.choice_id}.
                              </span>
                              <span>
                                {choice.text}
                                {!hasRequiredItem && (
                                  <span className="text-xs text-muted-foreground block sm:inline sm:ml-2 mt-1 sm:mt-0">
                                    (Szükséges: {choice.required_item})
                                  </span>
                                )}
                                {!hasRequiredGold && (
                                  <span className="text-xs text-muted-foreground block sm:inline sm:ml-2 mt-1 sm:mt-0">
                                    (Szükséges arany: {choice.required_gold})
                                  </span>
                                )}
                              </span>
                            </div>
                            {choice.test_type && (
                              <Badge variant="secondary" className="self-start sm:self-center sm:ml-auto">
                                {choice.test_type} próba
                              </Badge>
                            )}
                          </Button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GamePlay;
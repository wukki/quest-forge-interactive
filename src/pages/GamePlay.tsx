import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Heart,
  Shield,
  Zap,
  Dices,
  BookOpen,
  Save,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import MultipleCombat from "@/components/MultipleCombat";
import CharacterCreation from "@/components/CharacterCreation";
import adventuresData from "@/data/adventures.json";

const storyData = adventuresData as any;

const GamePlay = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [characterCreated, setCharacterCreated] = useState(false);
  const [currentSection, setCurrentSection] = useState(1);
  const [playerStats, setPlayerStats] = useState({
    health: 24,
    maxHealth: 24,
    skill: 12,
    luck: 10,
    maxLuck: 10,
    gold: 0
  });
  const [inventory, setInventory] = useState<string[]>([]);
  const [diceResult, setDiceResult] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [gameState, setGameState] = useState<Record<string, any>>({});
  const [combat, setCombat] = useState<{
    active: boolean;
    enemy: { name: string; health: number; maxHealth: number; skill: number };
    playerRoll: number | null;
    enemyRoll: number | null;
    round: number;
    message: string;
  } | null>(null);
  const [multipleCombat, setMultipleCombat] = useState<any>(null);

  const story = id ? storyData[parseInt(id) as keyof typeof storyData] : undefined;

  if (!story) {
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

  const currentStory = story.sections[currentSection as keyof typeof story.sections];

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

  const startCombat = (combatData: any) => {
    setCombat({
      active: true,
      enemy: {
        name: combatData.enemy.name,
        health: combatData.enemy.health,
        maxHealth: combatData.enemy.health,
        skill: combatData.enemy.skill
      },
      playerRoll: null,
      enemyRoll: null,
      round: 1,
      message: "A harc megkezdődött! Dobj a támadásodért!"
    });
    setGameState(prev => ({ 
      ...prev, 
      combatData: { onVictory: combatData.onVictory, onDefeat: combatData.onDefeat }
    }));
  };

  const attackRound = () => {
    if (!combat) return;

    const playerAttackRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const enemyAttackRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;

    const playerAttackStrength = playerStats.skill + playerAttackRoll;
    const enemyAttackStrength = combat.enemy.skill + enemyAttackRoll;

    let newPlayerHealth = playerStats.health;
    let newEnemyHealth = combat.enemy.health;
    let message = "";

    // Both attack simultaneously
    const playerHits = playerAttackStrength > enemyAttackStrength;
    const enemyHits = enemyAttackStrength > playerAttackStrength;

    if (playerHits && !enemyHits) {
      newEnemyHealth -= 2;
      message = `⚔️ Sikeres támadás! Sebzést okoztál az ellenségnek. (${newEnemyHealth} ÉP)`;
    } else if (enemyHits && !playerHits) {
      newPlayerHealth -= 2;
      message = `🛡️ Az ellenség támadása talált! Sebzést szenvedtél. (${newPlayerHealth} ÉP)`;
    } else if (playerHits && enemyHits) {
      newEnemyHealth -= 2;
      newPlayerHealth -= 2;
      message = `⚔️ Mindkét támadás talált! Mindketten sebződtetek. (Te: ${newPlayerHealth} ÉP, Ellenség: ${newEnemyHealth} ÉP)`;
    } else {
      message = "🔄 Mindkét támadás elkerült! Folytatódik a harc...";
    }

    setCombat({
      ...combat,
      playerRoll: playerAttackRoll,
      enemyRoll: enemyAttackRoll,
      enemy: { ...combat.enemy, health: newEnemyHealth },
      round: combat.round + 1,
      message
    });

    setPlayerStats(prev => ({ ...prev, health: newPlayerHealth }));

    // Check for victory or defeat after a short delay to show the result
    setTimeout(() => {
      if (newEnemyHealth <= 0) {
        setInventory(prev => [...prev, "Gyógyital"]);
        setPlayerStats(prev => ({ ...prev, gold: prev.gold + 3 }));
        setCombat(null);
        setCurrentSection(gameState.combatData.onVictory);
      } else if (newPlayerHealth <= 0) {
        setCombat(null);
        setCurrentSection(gameState.combatData.onDefeat);
      }
    }, 1500);
  };

  const handleChoice = (choice: any) => {
    // Check if required item is present
    if (choice.requiredItem && !inventory.includes(choice.requiredItem)) {
      return; // Don't allow selection
    }

    // Check if required gold is present
    if (choice.requiredGold && playerStats.gold < choice.requiredGold) {
      return; // Don't allow selection
    }

    // Handle consequences
    if (choice.consequence === "courage") {
      setInventory(prev => [...prev, "Ezüst amulett"]);
    } else if (choice.consequence === "greed") {
      setPlayerStats(prev => ({ ...prev, gold: prev.gold + 20 }));
    } else if (choice.consequence === "path_cleared") {
      // Continue story after combat victory
    } else if (choice.consequence === "temple_treasure") {
      setInventory(prev => [...prev, "Mágikus kard", "Tűzvédő tekercs"]);
      setPlayerStats(prev => ({ ...prev, skill: prev.skill + 2 }));
    } else if (choice.consequence === "goblin_bribe") {
      setPlayerStats(prev => ({ ...prev, gold: prev.gold - 10 }));
    } else if (choice.consequence === "goblins_defeated") {
      setInventory(prev => [...prev, "Gyógyital", "Ezüst gyűrű"]);
      setPlayerStats(prev => ({ ...prev, gold: prev.gold + 15 }));
    }

    // Handle tests (like skill checks)
    if (choice.test) {
      // For now, just proceed - in a full game you'd compare dice roll to difficulty
      setCurrentSection(choice.nextSection);
    } else {
      setCurrentSection(choice.nextSection);
    }

    // Reset dice
    setDiceResult(null);
  };

  // Check if current section has combat
  useEffect(() => {
    const storyWithCombat = currentStory as any;
    if (storyWithCombat?.combat && !combat) {
      startCombat(storyWithCombat.combat);
    }
    if (storyWithCombat?.multipleCombat && !multipleCombat) {
      setMultipleCombat(storyWithCombat.multipleCombat);
    }
  }, [currentSection]);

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
    setPlayerStats({ ...newStats, gold: 0 });
    setCharacterCreated(true);
  };

  if (!characterCreated) {
    return <CharacterCreation onComplete={handleCharacterCreation} />;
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

      <main className="flex-1 py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid lg:grid-cols-4 gap-6">
            
            {/* Character Panel */}
            <div className="lg:col-span-1 space-y-4">
              <Card className="p-4 sticky top-24">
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

                    {playerStats.gold > 0 && (
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">Arany</span>
                          <span className="text-sm font-bold">{playerStats.gold}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Inventory */}
                  {inventory.length > 0 && (
                    <div>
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
                  <div className="border-t pt-4">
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
                      <div className="text-center mt-2">
                        <span className="text-lg font-bold text-primary">
                          Eredmény: {diceResult}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* Story Content */}
            <div className="lg:col-span-3">
              <Card className="p-8">
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/kalandok/${id}`)}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Kilépés
                    </Button>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {currentSection}. fejezet
                      </span>
                    </div>
                  </div>

                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    {currentStory.text.split('\n').map((paragraph, index) => (
                      <p key={index} className="mb-4 text-foreground leading-relaxed">
                        {paragraph.trim()}
                      </p>
                    ))}
                  </div>

                  {/* Multiple Combat Section */}
                  {multipleCombat && (
                    <div className="pt-6 border-t">
                      <MultipleCombat
                        enemies={multipleCombat.enemies}
                        playerStats={playerStats}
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
                      />
                    </div>
                  )}

                  {/* Combat Section */}
                  {combat && combat.active && (
                    <div className="space-y-4 pt-6 border-t">
                      <div className="text-center">
                        <h3 className="font-bold text-xl mb-2">⚔️ Harc - {combat.round}. kör</h3>
                        <p className="text-lg font-semibold text-primary">{combat.enemy.name}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <Card className="p-4 border-2 border-primary/50">
                          <h4 className="font-semibold mb-3 text-center flex items-center justify-center gap-2">
                            <Shield className="w-4 h-4" />
                            Te
                          </h4>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Ügyesség:</span>
                              <span className="font-bold">{playerStats.skill}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Életerő:</span>
                              <span className="font-bold">{playerStats.health}/{playerStats.maxHealth}</span>
                            </div>
                            <Progress value={(playerStats.health / playerStats.maxHealth) * 100} className="h-2" />
                            {combat.playerRoll && (
                              <div className="text-center pt-2 border-t">
                                <div className="text-xs text-muted-foreground">Dobás eredménye</div>
                                <div className="font-bold text-lg text-primary">{combat.playerRoll}</div>
                                <div className="text-xs text-muted-foreground">
                                  Támadóerő: {playerStats.skill + combat.playerRoll}
                                </div>
                              </div>
                            )}
                          </div>
                        </Card>

                        <Card className="p-4 border-2 border-destructive/50">
                          <h4 className="font-semibold mb-3 text-center flex items-center justify-center gap-2">
                            <Zap className="w-4 h-4" />
                            {combat.enemy.name}
                          </h4>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Ügyesség:</span>
                              <span className="font-bold">{combat.enemy.skill}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Életerő:</span>
                              <span className="font-bold">{combat.enemy.health}/{combat.enemy.maxHealth}</span>
                            </div>
                            <Progress value={(combat.enemy.health / combat.enemy.maxHealth) * 100} className="h-2" />
                            {combat.enemyRoll && (
                              <div className="text-center pt-2 border-t">
                                <div className="text-xs text-muted-foreground">Dobás eredménye</div>
                                <div className="font-bold text-lg text-destructive">{combat.enemyRoll}</div>
                                <div className="text-xs text-muted-foreground">
                                  Támadóerő: {combat.enemy.skill + combat.enemyRoll}
                                </div>
                              </div>
                            )}
                          </div>
                        </Card>
                      </div>

                      {combat.message && (
                        <div className="text-center p-4 bg-muted rounded-lg border-2 border-primary/20">
                          <p className="font-semibold text-base">{combat.message}</p>
                        </div>
                      )}

                      <Button 
                        onClick={attackRound} 
                        className="w-full"
                        size="lg"
                      >
                        <Dices className="w-5 h-5 mr-2" />
                        {combat.round === 1 ? "🎲 Támadás! (Dobj 2D6)" : `🎲 ${combat.round}. kör - Támadás!`}
                      </Button>
                    </div>
                  )}

                  {/* Choices */}
                  {!combat && currentStory.choices && currentStory.choices.length > 0 && (
                    <div className="space-y-3 pt-6 border-t">
                      <h3 className="font-semibold text-lg">Mit teszel?</h3>
                      {currentStory.choices.map((choice, index) => {
                        const hasRequiredItem = !choice.requiredItem || inventory.includes(choice.requiredItem);
                        
                        return (
                          <Button
                            key={choice.id}
                            variant="outline"
                            className="w-full text-left h-auto p-4 justify-start"
                            onClick={() => handleChoice(choice)}
                            disabled={!hasRequiredItem}
                          >
                            <span className="font-semibold text-primary mr-3">
                              {choice.id}.
                            </span>
                            <span className={!hasRequiredItem ? "opacity-50" : ""}>
                              {choice.text}
                              {!hasRequiredItem && (
                                <span className="text-xs text-muted-foreground ml-2">
                                  (Szükséges: {choice.requiredItem})
                                </span>
                              )}
                            </span>
                            {choice.test && (
                              <Badge variant="secondary" className="ml-auto">
                                {choice.test.type} próba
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
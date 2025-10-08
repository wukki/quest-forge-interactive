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

// Sample story data for the first adventure
const storyData = {
  1: {
    title: "A Tűzhegy Varázslója",
    sections: {
      1: {
        text: `Régóta vágyakoztál már egy igazi kalandra, amikor egy reggel különös látogatót kapsz. 
        Egy idős férfi lép be házadba, ráncos arca és komor tekintete arról árulkodik, 
        hogy valami nagyon fontos ügyben jött.

        "Hős vagyok én?" - kérdezed magadtól, miközben a falusi tanács küldötte elmondja, 
        mi a helyzet. A Tűzhegy varázslója újra aktív. Évek óta nem hallottunk felőle, 
        de most újra megjelentek a démonjai, és a közeli falvakat terrorizálják.

        Az öregember egy térképet tesz eléd. "Ez mutatja az utat a Tűzhegy tornyához. 
        Senki más nem meri megkísérelni... Te vagy az egyetlen reményünk."

        Mit teszel?`,
        choices: [
          {
            id: 'A',
            text: "Elfogadod a küldetést és azonnal útra kelsz",
            consequence: "courage",
            nextSection: 2
          },
          {
            id: 'B', 
            text: "Megkérdezed, milyen jutalom vár rád",
            consequence: "greed",
            nextSection: 3
          },
          {
            id: 'C',
            text: "Több időt kérsz a felkészülésre",
            consequence: "preparation",
            nextSection: 4
          }
        ]
      },
      2: {
        text: `Bátorságodat látva az öregember elégedetten bólint. "Tudtam, hogy rád számíthatunk!" 
        - mondja, és átnyújt neked egy kis ezüst amulettet.

        "Ez segíteni fog az úton. A varázsló démoni szolgái kerülik az ezüstöt."

        Felszerelésed ellenőrzése után útra kelsz. A Tűzhegy lábánál egy elágazáshoz érsz. 
        A térkép szerint két út vezet a csúcsra: egy meredek, de rövid ösvény a sziklák között, 
        vagy egy hosszabb, de biztonságosabbnak tűnő út a völgyön át.

        Melyik utat választod?`,
        choices: [
          {
            id: 'A',
            text: "A meredek sziklaösvényt a csúcs felé",
            consequence: "risky_path",
            nextSection: 5,
            test: { type: "skill", difficulty: 7 }
          },
          {
            id: 'B',
            text: "A hosszabb, de biztonságosabb völgyi utat",
            consequence: "safe_path", 
            nextSection: 8
          }
        ]
      },
      8: {
        text: `A völgyi úton haladva egy ősi, részben lerombolt templomhoz érsz. 
        A bejárat előtt egy furcsa, ezüstös fénnyel világító pecsét látható.

        Ahogy közelebb lépsz, a pecsét pulzálni kezd. Érzed, hogy erős mágia őrzi ezt a helyet.
        
        A templom körül egy ösvény vezet tovább a hegy felé, de talán érdemes lenne 
        megvizsgálni ezt a különös helyet...`,
        choices: [
          {
            id: 'A',
            text: "Belépés a templomba az Ezüst amulett segítségével",
            consequence: "temple_enter",
            nextSection: 9,
            requiredItem: "Ezüst amulett"
          },
          {
            id: 'B',
            text: "Folytatod az utad a templom körül",
            consequence: "bypass_temple",
            nextSection: 1
          }
        ]
      },
      9: {
        text: `Az Ezüst amuletted fénye rezonál a pecsétel. A bejárat megnyílik előtted!

        A templom belsejében egy ősi kincstárat találsz. A falakra vésett írások szerint 
        ez egy régi rend szentélye volt, akik a Tűzhegy varázslója ellen harcoltak.

        Találsz egy mágikus kardot (+2 Ügyesség) és egy ősi tekercsett, ami védelmet nyújt 
        a tűz ellen.

        Felvértezve folytatod az utad.`,
        choices: [
          {
            id: 'A',
            text: "Folytatod a kalandot",
            consequence: "temple_treasure",
            nextSection: 1
          }
        ]
      },
      3: {
        text: `Az öregember homloka ráncokba szalad. "Jutalom?" - kérdezi visszakérdezően. 
        "Egész földünk szabadsága a tét, és te jutalomról beszélsz?"

        Hosszú csend után mégis bólint. "Nos, ha ez motivál... A varázsló kincsestárnyáról 
        szóló legendák nem alaptalanok. De emlékezz: a mohóság sokakat elpusztított már."

        Átad egy régi bőrzacskót. "Itt van 20 aranyad útravalónak. De vigyázz - 
        a kapzsiság átka súlyosabb minden varázslónál."

        Mit teszel most?`,
        choices: [
          {
            id: 'A',
            text: "Útra kelsz a kincses ígéretével motiválva",
            consequence: "greedy_start",
            nextSection: 7
          },
          {
            id: 'B',
            text: "Megbánod a kérdésedet és tiszta szívből vállalod a küldetést",
            consequence: "redemption",
            nextSection: 2
          }
        ]
      },
      5: {
        text: `A meredek sziklaösvényt választod. Az út veszélyes, de gyorsabb. 
        Ahogy felmászol a sziklák között, hirtelen egy félelmetes morgást hallasz.

        Egy Sziklakobold ugorja elő a sziklafalból! Zöld bőre csillog a napfényben, 
        hegyes fogai vicsorganak feléd. Kardját fenyegetően suhogtatja.

        "Nem mész tovább!" - üvölti. "Ez az én területem!"

        Harcolnod kell!`,
        choices: [],
        combat: {
          enemy: {
            name: "Sziklakobold",
            health: 6,
            skill: 6
          },
          onVictory: 6,
          onDefeat: 999
        }
      },
      6: {
        text: `A harci lázad lassan alábbhagy. A Sziklakobold legyőzve fekszik előtted.

        Ahogy átkutatod a területet, egy kis barlangot találsz, ahol a kobold lakott. 
        Bent találsz 3 aranyat és egy használható gyógyital üveget.

        Az ösvény most már szabadon áll előtted. Folytatod az utad a Tűzhegy felé.`,
        choices: [
          {
            id: 'A',
            text: "Folytatod az utad felfele",
            consequence: "path_cleared",
            nextSection: 10
          }
        ]
      },
      10: {
        text: `Ahogy tovább mászol a sziklákon, egy keskenységhez érsz. 
        
        Túloldalon egy ősi kőhíd vezet tovább, de három alak jelenik meg előtted - 
        három Goblin Rablóvezér! Mocskos páncéljuk és rozsdás fegyvereik ellenére 
        veszélyesnek tűnnek.

        "Senki nem megy tovább fizetés nélkül!" - röhög az egyik.
        "Vagy harcolsz, vagy fizetsz 10 aranyat!" - teszi hozzá a másik.

        Mit teszel?`,
        choices: [
          {
            id: 'A',
            text: "Harcolsz mind a három goblinnal egyszerre",
            consequence: "goblin_fight",
            nextSection: 11
          },
          {
            id: 'B',
            text: "Fizetsz 10 aranyat (ha van elég)",
            consequence: "goblin_bribe",
            nextSection: 12,
            requiredGold: 10
          }
        ]
      },
      11: {
        text: `Kardodat rántod és harcra készültél. A három goblin körülvesz!
        
        Ez kemény harc lesz - mind a hárman támadnak egyszerre!`,
        choices: [],
        multipleCombat: {
          enemies: [
            { name: "Goblin Rablóvezér #1", health: 5, skill: 5 },
            { name: "Goblin Rablóvezér #2", health: 5, skill: 5 },
            { name: "Goblin Rablóvezér #3", health: 6, skill: 6 }
          ],
          onVictory: 13,
          onDefeat: 999
        }
      },
      12: {
        text: `A goblinok mohón kapják el az aranyakat.
        
        "Menj csak, menj!" - legyintenek, miközben a pénzt osztják el egymás között.
        
        Áthaladtál a hídon veszteség nélkül, bár pénztárcád könnyebb lett.`,
        choices: [
          {
            id: 'A',
            text: "Folytatod az utadat",
            consequence: "peaceful_pass",
            nextSection: 1
          }
        ]
      },
      13: {
        text: `A három goblin legyőzve fekszik előtted! Kemény harc volt.
        
        Átkutatod őket és találsz 15 aranyat, egy gyógyitalt és egy kis ezüst gyűrűt.
        
        A híd most szabadon áll előtted. Folytatod az utad a Tűzhegy tornya felé.`,
        choices: [
          {
            id: 'A',
            text: "Folytatod az utadat",
            consequence: "goblins_defeated",
            nextSection: 1
          }
        ]
      },
      999: {
        text: `A Sziklakobold kardja áthatol a védelmeden. Súlyos sebeket szenvedsz...

        Ahogy a földre zuhansz, az utolsó gondolatod a faludra terelődik. 
        Nem tudtad megmenteni őket. A Tűzhegy varázslója győzött.

        A kalandod itt véget ért.`,
        choices: []
      }
    }
  }
};

const GamePlay = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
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
            <Button variant="outline" onClick={() => setCurrentSection(1)}>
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
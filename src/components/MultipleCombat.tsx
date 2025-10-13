import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sword, Shield, Skull, Heart } from "lucide-react";

interface Enemy {
  id: number;
  name: string;
  health: number;
  maxHealth: number;
  skill: number;
  isAlive: boolean;
}

interface MultipleCombatProps {
  enemies: Array<{
    name: string;
    health: number;
    skill: number;
    rewards?: {
      gold?: number;
      items?: string[];
    };
  }>;
  playerStats: {
    health: number;
    skill: number;
    luck: number;
  };
  onVictory: () => void;
  onDefeat: () => void;
  onPlayerDamage: (damage: number) => void;
  onLuckChange?: (change: number) => void;
  onReward?: (rewards: { gold: number; items: string[] }) => void;
}

const MultipleCombat = ({ 
  enemies: initialEnemies, 
  playerStats, 
  onVictory, 
  onDefeat,
  onPlayerDamage,
  onLuckChange,
  onReward
}: MultipleCombatProps) => {
  const [enemies, setEnemies] = useState<Enemy[]>(
    initialEnemies.map((enemy, index) => ({
      id: index,
      name: enemy.name,
      health: enemy.health,
      maxHealth: enemy.health,
      skill: enemy.skill,
      isAlive: true
    }))
  );
  const [selectedEnemyIndex, setSelectedEnemyIndex] = useState<number | null>(null);
  const [round, setRound] = useState(1);
  const [message, setMessage] = useState("Több ellenség áll előtted! Válassz egyet, akit megtámadsz!");
  const [combatRolls, setCombatRolls] = useState<{
    playerRolls: Array<{ enemyIndex: number; roll: number; strength: number }>;
    enemyRolls: Array<{ index: number; roll: number; strength: number }>;
  } | null>(null);
  const [isAttacking, setIsAttacking] = useState(false);
  const [autoUseLuck, setAutoUseLuck] = useState(false);
  const [luckTestState, setLuckTestState] = useState<{
    type: 'player_hit' | 'player_damaged';
    enemyIndex: number;
    damage: number;
  } | null>(null);
  const [luckTestResult, setLuckTestResult] = useState<{
    roll: number;
    success: boolean;
  } | null>(null);

  const aliveEnemies = enemies.filter(e => e.isAlive);

  const attackEnemy = (enemyIndex: number, withLuck: boolean = false) => {
    if (isAttacking) return;
    
    setIsAttacking(true);
    setSelectedEnemyIndex(enemyIndex);
    setAutoUseLuck(withLuck);
    
    // Minden élő ellenség dobása
    const enemyRolls = enemies
      .map((enemy, index) => {
        if (!enemy.isAlive) return null;
        const diceRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
        return {
          index,
          roll: diceRoll,
          strength: enemy.skill + diceRoll
        };
      })
      .filter(r => r !== null) as Array<{ index: number; roll: number; strength: number }>;

    // Játékos minden élő ellenséghez külön dob
    const playerRolls = enemyRolls.map(enemyRoll => {
      const diceRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
      return {
        enemyIndex: enemyRoll.index,
        roll: diceRoll,
        strength: playerStats.skill + diceRoll
      };
    });

    setCombatRolls({
      playerRolls,
      enemyRolls
    });

    setTimeout(() => {
      let newEnemies = [...enemies];
      let damageToPlayer = 0;
      let messages: string[] = [];
      let playerHitEnemy = false;
      let playerWasDamaged = false;
      let targetEnemyIndex = -1;

      // Minden élő ellenséggel való harc
      enemyRolls.forEach(enemyRoll => {
        const enemy = newEnemies[enemyRoll.index];
        if (!enemy.isAlive) return;

        const playerRoll = playerRolls.find(r => r.enemyIndex === enemyRoll.index);
        if (!playerRoll) return;

        if (enemyRoll.index === enemyIndex) {
          // A kiválasztott ellenféllel való harc - normál harc
          if (playerRoll.strength > enemyRoll.strength) {
            // Játékos sebez
            playerHitEnemy = true;
            targetEnemyIndex = enemyRoll.index;
            newEnemies[enemyRoll.index].health -= 2;
            if (newEnemies[enemyRoll.index].health <= 0) {
              newEnemies[enemyRoll.index].isAlive = false;
              messages.push(`⚔️ Legyőzted ${enemy.name}-t!`);
            } else {
              messages.push(`⚔️ Sebzést okoztál ${enemy.name}-nak! (${newEnemies[enemyRoll.index].health}/${newEnemies[enemyRoll.index].maxHealth} ÉP)`);
            }
          } else if (enemyRoll.strength > playerRoll.strength) {
            // Kiválasztott ellenség sebez
            playerWasDamaged = true;
            targetEnemyIndex = enemyRoll.index;
            damageToPlayer += 2;
            messages.push(`🛡️ ${enemy.name} támadása talált!`);
          } else {
            // Egyenlő
            messages.push(`🔄 Kivédted ${enemy.name} támadását!`);
          }
        } else {
          // A többi ellenséggel csak védekezés
          if (enemyRoll.strength > playerRoll.strength) {
            // Az ellenség sebez
            damageToPlayer += 2;
            messages.push(`💢 ${enemy.name} támadása talált!`);
          } else {
            // Kivédve
            messages.push(`🛡️ Kivédted ${enemy.name} támadását.`);
          }
        }
      });

      // Ha nincs SZERENCSE próba lehetőség, alkalmazzuk a sebzést
      if (!playerHitEnemy && !playerWasDamaged) {
        if (damageToPlayer > 0) {
          onPlayerDamage(damageToPlayer);
          messages.push(`💔 Összesen ${damageToPlayer} sebzést szenvedtél ebben a fordulóban.`);
        }
      } else if (damageToPlayer > 0 && !playerWasDamaged) {
        // Csak a többi ellenség sebzett, a kiválasztott ellen nem
        onPlayerDamage(damageToPlayer);
        messages.push(`💔 Összesen ${damageToPlayer} sebzést szenvedtél a többi ellenségtől.`);
      }

      setEnemies(newEnemies);
      setMessage(messages.join(" "));
      setRound(round + 1);

      // Automatikus szerencse használat, ha szerencsés támadást választottunk ÉS a játékos sebzett
      if (withLuck && playerHitEnemy && playerStats.luck > 0) {
        // SZERENCSE próba state beállítása
        setLuckTestState({ type: 'player_hit', enemyIndex: targetEnemyIndex, damage: 2 });
        
        // Az automatikus szerencse próba azonnal megtörténik
        setTimeout(() => {
          // Automatikus szerencse tesztelés
          const luckRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
          const success = luckRoll <= playerStats.luck;
          
          setLuckTestResult({ roll: luckRoll, success });
          
          // SZERENCSE pont levonása
          if (onLuckChange) {
            onLuckChange(-1);
          }
          
          setTimeout(() => {
            let extraMessage = "";
            
            if (success) {
              // SZERENCSÉD volt: +2 további sebzés (összesen 4)
              const updatedEnemies = [...newEnemies];
              updatedEnemies[targetEnemyIndex].health -= 2;
              setEnemies(updatedEnemies);
              extraMessage = `🍀 SZERENCSÉD volt! Komoly sebet ejtettél! (+2 további sebzés)`;
              
              // Ellenőrizzük, hogy meghalt-e
              if (updatedEnemies[targetEnemyIndex].health <= 0) {
                updatedEnemies[targetEnemyIndex].isAlive = false;
                extraMessage += ` ${updatedEnemies[targetEnemyIndex].name} legyőzve!`;
              }
              
              setMessage(prev => prev + " " + extraMessage);
              
              setTimeout(() => {
                setLuckTestResult(null);
                setLuckTestState(null);
                setAutoUseLuck(false);
                checkVictoryDefeat(updatedEnemies, 0);
              }, 1000);
            } else {
              // Balszerencse: vissza kell adni 1 pontot (összesen csak 1 sebzés)
              const updatedEnemies = [...newEnemies];
              updatedEnemies[targetEnemyIndex].health += 1;
              setEnemies(updatedEnemies);
              extraMessage = `😞 Balszerencse! Csak karcolás lett. (1 pont visszaadva)`;
              
              setMessage(prev => prev + " " + extraMessage);
              
              setTimeout(() => {
                setLuckTestResult(null);
                setLuckTestState(null);
                setAutoUseLuck(false);
                checkVictoryDefeat(updatedEnemies, 0);
              }, 1000);
            }
          }, 1000);
        }, 1500);
      } else if (!playerHitEnemy && !playerWasDamaged) {
        // Győzelem/vereség ellenőrzése - de csak ha nincs SZERENCSE próba
        setTimeout(() => {
          checkVictoryDefeat(newEnemies, damageToPlayer);
        }, 1500);
      } else if (playerWasDamaged && !withLuck) {
        // SZERENCSE próba state beállítása védekezéshez (ha nem automatikus)
        setLuckTestState({ type: 'player_damaged', enemyIndex: targetEnemyIndex, damage: 2 });
      } else if (playerHitEnemy && !withLuck) {
        // SZERENCSE próba state beállítása támadáshoz (ha nem automatikus)
        setLuckTestState({ type: 'player_hit', enemyIndex: targetEnemyIndex, damage: 2 });
      }
    }, 800);
  };

  const checkVictoryDefeat = (newEnemies: Enemy[], damageToPlayer: number) => {
    const stillAlive = newEnemies.filter(e => e.isAlive);
    if (stillAlive.length === 0) {
      setMessage("🎉 Győzelem! Minden ellenséget legyőztél!");
      
      // Jutalmak összegyűjtése
      if (onReward) {
        let totalGold = 0;
        let allItems: string[] = [];
        
        initialEnemies.forEach((enemy) => {
          if (enemy.rewards) {
            totalGold += enemy.rewards.gold || 0;
            allItems = [...allItems, ...(enemy.rewards.items || [])];
          }
        });
        
        if (totalGold > 0 || allItems.length > 0) {
          onReward({ gold: totalGold, items: allItems });
        }
      }
      
      setTimeout(() => onVictory(), 2000);
    } else if (playerStats.health - damageToPlayer <= 0) {
      setMessage("💀 Vereség... Az életerőd elfogyott.");
      setTimeout(() => onDefeat(), 2000);
    } else {
      setCombatRolls(null);
      setSelectedEnemyIndex(null);
      setIsAttacking(false);
    }
  };

  const testLuck = () => {
    if (!luckTestState) return;
    
    const luckRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const success = luckRoll <= playerStats.luck;
    
    setLuckTestResult({ roll: luckRoll, success });
    
    // SZERENCSE pont levonása
    if (onLuckChange) {
      onLuckChange(-1);
    }
    
    setTimeout(() => {
      let adjustedDamage = 0;
      let extraMessage = "";
      
      if (luckTestState.type === 'player_hit') {
        // Játékos sebzett
        if (success) {
          // SZERENCSÉD volt: +2 további sebzés (összesen 4)
          const newEnemies = [...enemies];
          newEnemies[luckTestState.enemyIndex].health -= 2;
          setEnemies(newEnemies);
          extraMessage = `🍀 SZERENCSÉD volt! Komoly sebet ejtettél! (+2 további sebzés)`;
          
          // Ellenőrizzük, hogy meghalt-e
          if (newEnemies[luckTestState.enemyIndex].health <= 0) {
            newEnemies[luckTestState.enemyIndex].isAlive = false;
            extraMessage += ` ${newEnemies[luckTestState.enemyIndex].name} legyőzve!`;
          }
        } else {
          // Balszerencse: vissza kell adni 1 pontot (összesen csak 1 sebzés)
          const newEnemies = [...enemies];
          newEnemies[luckTestState.enemyIndex].health += 1;
          setEnemies(newEnemies);
          extraMessage = `😞 Balszerencse! Csak karcolás lett. (1 pont visszaadva)`;
        }
      } else {
        // Játékost sebezték
        if (success) {
          // SZERENCSÉD volt: csak 1 pont sebzés
          adjustedDamage = -1;
          extraMessage = `🍀 SZERENCSÉD volt! Elkerülted a teljes csapást! (1 pont kevesebb sebzés)`;
        } else {
          // Balszerencse: +1 további sebzés (összesen 3)
          adjustedDamage = 1;
          extraMessage = `😞 Balszerencse! Komoly találat ért! (+1 további sebzés)`;
        }
        
        onPlayerDamage(luckTestState.damage + adjustedDamage);
      }
      
      setMessage(prev => prev + " " + extraMessage);
      
      setTimeout(() => {
        setLuckTestResult(null);
        setLuckTestState(null);
        setAutoUseLuck(false);
        checkVictoryDefeat(enemies, luckTestState.type === 'player_damaged' ? (luckTestState.damage + adjustedDamage) : 0);
      }, autoUseLuck ? 1000 : 2000);
    }, 1000);
  };

  const skipLuck = () => {
    if (!luckTestState) return;
    
    // Alkalmazzuk az eredeti sebzést
    if (luckTestState.type === 'player_damaged') {
      onPlayerDamage(luckTestState.damage);
    }
    
    setLuckTestState(null);
    setLuckTestResult(null);
    
    setTimeout(() => {
      checkVictoryDefeat(enemies, luckTestState.type === 'player_damaged' ? luckTestState.damage : 0);
    }, 500);
  };

  return (
    <Card className="p-4 md:p-6 space-y-4 md:space-y-6 border-2 border-destructive/50 shadow-2xl">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Skull className="w-5 h-5 md:w-6 md:h-6 text-destructive" />
          <h3 className="text-xl md:text-2xl font-bold text-destructive">
            {aliveEnemies.length > 1 ? "Többszörös Harc!" : "Harc!"}
          </h3>
          <Skull className="w-5 h-5 md:w-6 md:h-6 text-destructive" />
        </div>
        <Badge variant="destructive" className="text-xs md:text-sm">
          Kör #{round}
        </Badge>
      </div>

      {/* Combat Message */}
      <div className="p-3 md:p-4 bg-muted/50 rounded-lg text-center">
        <p className="text-xs md:text-sm font-medium">{message}</p>
      </div>

      {/* Combat Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        {/* Player Column */}
        <div className="space-y-3 md:space-y-4">
          <div className="p-3 rounded-lg border-2 bg-card border-primary/50">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="font-bold text-sm">Te</span>
                </div>
              </div>
              
              <div className="flex justify-between text-sm">
                <span>Ügyesség:</span>
                <span className="font-bold">{playerStats.skill}</span>
              </div>

              <div className="flex items-center gap-2">
                <Heart className="w-3 h-3 text-primary" />
                <Progress
                  value={(playerStats.health / playerStats.health) * 100}
                  className="flex-1 h-1"
                />
                <span className="text-xs font-bold whitespace-nowrap">
                  {playerStats.health}
                </span>
              </div>

              {combatRolls && (
                <div className="space-y-2 border-t pt-2 mt-2">
                  <div className="text-xs text-muted-foreground text-center">Dobások:</div>
                  {combatRolls.playerRolls.map((playerRoll) => {
                    const enemy = enemies[playerRoll.enemyIndex];
                    return (
                      <div key={playerRoll.enemyIndex} className={`text-center p-2 rounded ${
                        playerRoll.enemyIndex === selectedEnemyIndex ? 'bg-primary/20' : 'bg-muted/50'
                      }`}>
                        <div className="text-xs text-muted-foreground">vs {enemy.name}</div>
                        <div className="font-bold text-2xl text-primary">{playerRoll.strength}</div>
                        <div className="text-xs text-muted-foreground">
                          Dobás: {playerRoll.roll}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Enemies Column */}
        <div className="space-y-3 md:space-y-4">
          <div className="space-y-3">
            {enemies.map((enemy, index) => (
              <div
                key={enemy.id}
                className={`p-3 rounded-lg border-2 transition-all ${
                  enemy.isAlive
                    ? index === selectedEnemyIndex 
                      ? "bg-destructive/20 border-destructive"
                      : "bg-card border-destructive/30"
                    : "bg-muted/30 border-muted opacity-50"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {enemy.isAlive ? (
                        <Sword className="w-4 h-4 text-destructive" />
                      ) : (
                        <Skull className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className="font-bold text-sm">
                        {enemy.name}
                        {!enemy.isAlive && " (Legyőzve)"}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Ügyesség:</span>
                    <span className="font-bold">{enemy.skill}</span>
                  </div>

                  {enemy.isAlive && (
                    <>
                      <div className="flex items-center gap-2">
                        <Heart className="w-3 h-3 text-destructive" />
                        <Progress
                          value={(enemy.health / enemy.maxHealth) * 100}
                          className="flex-1 h-1"
                        />
                        <span className="text-xs font-bold whitespace-nowrap">
                          {enemy.health}/{enemy.maxHealth}
                        </span>
                      </div>

                      {combatRolls && combatRolls.enemyRolls.find(r => r.index === index) && (
                        <div className="text-center py-1 bg-muted/50 rounded">
                          <div className="font-bold text-2xl text-destructive">
                            {combatRolls.enemyRolls.find(r => r.index === index)?.strength}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Dobás: {combatRolls.enemyRolls.find(r => r.index === index)?.roll}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => attackEnemy(index, false)}
                          disabled={isAttacking || !enemy.isAlive}
                          className="flex-1"
                        >
                          <Sword className="w-4 h-4 mr-2" />
                          Támadás
                        </Button>
                        
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => attackEnemy(index, true)}
                          disabled={isAttacking || !enemy.isAlive || playerStats.luck <= 0}
                          className="flex-1"
                          title={playerStats.luck <= 0 ? "Nincs SZERENCSE pontod" : "Automatikus SZERENCSE próba támadáskor"}
                        >
                          <Shield className="w-4 h-4 mr-2" />
                          Szerencsés
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SZERENCSE próba panel - csak kézi próbához */}
      {luckTestState && !autoUseLuck && (
        <div className="p-4 bg-primary/10 border-2 border-primary rounded-lg space-y-3">
          <div className="text-center">
            <h4 className="font-bold text-lg mb-2">
              {luckTestState.type === 'player_hit' 
                ? '⚔️ Tedd próbára a SZERENCSÉDET!'
                : '🛡️ Tedd próbára a SZERENCSÉDET!'}
            </h4>
            <p className="text-sm text-muted-foreground mb-3">
              {luckTestState.type === 'player_hit'
                ? 'Sikeres: +2 további sebzés (összesen 4). Balszerencse: 1 pont visszaadva (összesen 1).'
                : 'Sikeres: csak 1 pont sebzés. Balszerencse: +1 további sebzés (összesen 3).'}
            </p>
            <div className="text-xs text-muted-foreground mb-3">
              Jelenlegi SZERENCSE: {playerStats.luck} | Dobás ≤ {playerStats.luck} = siker
            </div>
            {luckTestResult && (
              <div className="mb-3 p-3 bg-muted rounded">
                <div className="text-2xl font-bold mb-1">
                  Dobás: {luckTestResult.roll}
                </div>
                <div className={`font-semibold ${luckTestResult.success ? 'text-green-500' : 'text-destructive'}`}>
                  {luckTestResult.success ? '🍀 SZERENCSÉD VOLT!' : '😞 BALSZERENCSE!'}
                </div>
              </div>
            )}
          </div>
          {!luckTestResult && (
            <div className="flex gap-2">
              <Button
                variant="default"
                onClick={testLuck}
                className="flex-1"
                disabled={playerStats.luck <= 0}
              >
                <Shield className="w-4 h-4 mr-2" />
                Próbára teszem (-1 SZERENCSE)
              </Button>
              <Button
                variant="outline"
                onClick={skipLuck}
                className="flex-1"
              >
                Kihagyom
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="text-center text-xs text-muted-foreground">
        💡 Választott ellenféllel normál harc. A többi ellenséggel csak védekezel - mindegyikhez külön dobsz!
      </div>
    </Card>
  );
};

export default MultipleCombat;

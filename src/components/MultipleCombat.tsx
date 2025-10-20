import {useState} from "react";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
import {Progress} from "@/components/ui/progress";
import {Badge} from "@/components/ui/badge";
import {Heart, Shield, Skull, Sword, Swords, ShieldCheck, CircleSlash, HeartCrack, Sparkles, Frown, Trophy} from "lucide-react";
import {CombatStatus} from "@/types/CombatStatus.ts";

interface MultipleCombatProps {
  enemies: Enemy[];
  playerStats: PlayerStats;
  onCombatStatusChange: (status: CombatStatus) => void;
  onPlayerDamage: (damage: number) => void;
  onLuckChange?: (change: number) => void;
  martialArt?: MartialArt;
}

const MultipleCombat = ({
  enemies: initialEnemies,
  playerStats,
  onCombatStatusChange,
  onPlayerDamage,
  onLuckChange,
  martialArt,
}: MultipleCombatProps) => {
  const [enemies, setEnemies] = useState<Enemy[]>(
    initialEnemies.map((enemy, index) => ({
      id: index,
      name: enemy.name,
      health: enemy.health,
      maxHealth: enemy.health,
      escape_health: enemy.escape_health,
      skill: enemy.skill,
      isAlive: true
    }))
  );
  const [round, setRound] = useState(1);
  const [messages, setMessages] = useState<Array<{icon: any, text: string}>>([{icon: Swords, text: "Több ellenség áll előtted! Válassz egyet, akit megtámadsz!"}]);
  const [isProcessing, setIsProcessing] = useState(false);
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
  
  // Track which enemies we've fought this round
  const [processedEnemiesThisRound, setProcessedEnemiesThisRound] = useState<Set<number>>(new Set());
  const [firstEnemyThisRound, setFirstEnemyThisRound] = useState<number | null>(null);
  const [currentCombatRoll, setCurrentCombatRoll] = useState<{
    playerRoll: number;
    playerStrength: number;
    enemyRoll: number;
    enemyStrength: number;
    enemyIndex: number;
  } | null>(null);

  const aliveEnemies = enemies.filter(e => e.isAlive);

  const fightEnemy = (enemyIndex: number, isAttack: boolean, withLuck: boolean = false) => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    setAutoUseLuck(withLuck);
    
    const enemy = enemies[enemyIndex];
    
    // Dobások
    const enemyRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const playerRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const enemyStrength = enemy.skill + enemyRoll;
    const playerStrength = playerStats.skill + playerRoll;
    
    setCurrentCombatRoll({
      playerRoll,
      playerStrength,
      enemyRoll,
      enemyStrength,
      enemyIndex
    });
    
    // Mark this enemy as processed
    if (isAttack && firstEnemyThisRound === null) {
      setFirstEnemyThisRound(enemyIndex);
    }
    
    setTimeout(() => {
      let newEnemies = [...enemies];
      let damageToPlayer = 0;
      let combatMessages: Array<{icon: any, text: string}> = [];
      let playerHitEnemy = false;
      let playerWasDamaged = false;
      
      if (isAttack) {
        // TÁMADÁS
        if (playerStrength > enemyStrength) {
          // Játékos sebez
          playerHitEnemy = true;
          newEnemies[enemyIndex].health -= 2;
          if (newEnemies[enemyIndex].health <= 0) {
            newEnemies[enemyIndex].isAlive = false;
            combatMessages.push({icon: Skull, text: `Legyőzted ${enemy.name}-t!`});
          } else {
            combatMessages.push({icon: Swords, text: `Sebzést okoztál ${enemy.name}-nak! (${newEnemies[enemyIndex].health}/${newEnemies[enemyIndex].maxHealth} ÉP)`});
          }
        } else if (enemyStrength > playerStrength) {
          // Ellenség sebez
          playerWasDamaged = true;
          damageToPlayer = 2;
          combatMessages.push({icon: HeartCrack, text: `${enemy.name} támadása talált!`});
        } else {
          // Egyenlő
          combatMessages.push({icon: ShieldCheck, text: `Kivédted ${enemy.name} támadását!`});
        }
      } else {
        // VÉDEKEZÉS
        if (enemyStrength > playerStrength) {
          // Ellenség sebez
          playerWasDamaged = true;
          damageToPlayer = 2;
          combatMessages.push({icon: HeartCrack, text: `${enemy.name} sebzést okozott neked!`});
        } else {
          // Kivédted
          combatMessages.push({icon: Shield, text: `Kivédted ${enemy.name} támadását!`});
        }
      }
      
      // Sebzés alkalmazása
      if (damageToPlayer > 0) {
        onPlayerDamage(damageToPlayer);
      }
      
      setEnemies(newEnemies);
      setMessages(combatMessages);
      
      // Mark enemy as processed
      setProcessedEnemiesThisRound(prev => new Set(prev).add(enemyIndex));
      
      // Automatikus szerencse használat
      if (withLuck && playerStats.luck > 0) {
        if (isAttack && playerHitEnemy) {
          // Szerencsés támadás
          setLuckTestState({ type: 'player_hit', enemyIndex, damage: 2 });
          
          setTimeout(() => {
            const luckRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
            const success = luckRoll <= playerStats.luck;
            setLuckTestResult({ roll: luckRoll, success });
            
            if (onLuckChange) onLuckChange(-1);
            
            setTimeout(() => {
              let extraMessage = "";
              
              if (success) {
                const updatedEnemies = [...newEnemies];
                updatedEnemies[enemyIndex].health -= 2;
                setEnemies(updatedEnemies);
                extraMessage = `SZERENCSÉD volt! Komoly sebet ejtettél! (+2 további sebzés)`;
                
                if (updatedEnemies[enemyIndex].health <= 0) {
                  updatedEnemies[enemyIndex].isAlive = false;
                  extraMessage += ` ${updatedEnemies[enemyIndex].name} legyőzve!`;
                }
                
                setMessages(prev => [...prev, {icon: Sparkles, text: extraMessage}]);
                
                setTimeout(() => {
                  setLuckTestResult(null);
                  setLuckTestState(null);
                  setAutoUseLuck(false);
                  finishCombatTurn(updatedEnemies, 0);
                }, 1000);
              } else {
                const updatedEnemies = [...newEnemies];
                updatedEnemies[enemyIndex].health += 1;
                setEnemies(updatedEnemies);
                extraMessage = `Balszerencse! Csak karcolás lett. (1 pont visszaadva)`;
                
                setMessages(prev => [...prev, {icon: Frown, text: extraMessage}]);
                
                setTimeout(() => {
                  setLuckTestResult(null);
                  setLuckTestState(null);
                  setAutoUseLuck(false);
                  finishCombatTurn(updatedEnemies, 0);
                }, 1000);
              }
            }, 1000);
          }, 1500);
        } else if (playerWasDamaged && damageToPlayer > 0) {
          // Szerencsés védekezés - CSAK HA TALÁLAT ÉRTE A KARAKTERT
          setLuckTestState({ type: 'player_damaged', enemyIndex, damage: damageToPlayer });
          
          setTimeout(() => {
            const luckRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
            const success = luckRoll <= playerStats.luck;
            setLuckTestResult({ roll: luckRoll, success });
            
            if (onLuckChange) onLuckChange(-1);
            
            setTimeout(() => {
              let adjustedDamage = 0;
              let extraMessage = "";
              
              if (success) {
                adjustedDamage = -1;
                extraMessage = `SZERENCSÉD volt! Elkerülted a teljes csapást! (1 pont kevesebb sebzés)`;
                onPlayerDamage(-1); // Give back 1 HP
              } else {
                adjustedDamage = 1;
                extraMessage = `Balszerencse! Komoly találat ért! (+1 további sebzés)`;
                onPlayerDamage(1); // Take 1 more damage
              }
              
              setMessages(prev => [...prev, {icon: success ? Sparkles : Frown, text: extraMessage}]);
              
              setTimeout(() => {
                setLuckTestResult(null);
                setLuckTestState(null);
                setAutoUseLuck(false);
                finishCombatTurn(newEnemies, damageToPlayer + adjustedDamage);
              }, 1000);
            }, 1000);
          }, 1500);
        } else {
          // No luck test needed
          setTimeout(() => {
            finishCombatTurn(newEnemies, damageToPlayer);
          }, 1500);
        }
      } else {
        // No luck
        setTimeout(() => {
          finishCombatTurn(newEnemies, damageToPlayer);
        }, 1500);
      }
    }, 800);
  };
  
  const finishCombatTurn = (newEnemies: Enemy[], finalDamage: number) => {
    setCurrentCombatRoll(null);
    
    // Először ellenőrizzük a menekülés feltételét (minden harc után azonnal)
    const canEscape = newEnemies.find(e => e.isAlive && e.health <= e.escape_health);
    if (canEscape) {
      setTimeout(() => {
        onCombatStatusChange(CombatStatus.ESCAPE);
      }, 500);
      return;
    }
    
    // Check if all alive enemies have been processed
    const aliveEnemiesCount = newEnemies.filter(e => e.isAlive).length;
    const processedCount = processedEnemiesThisRound.size + 1; // +1 for current
    
    if (processedCount >= aliveEnemiesCount) {
      // Round complete, reset for next round
      setTimeout(() => {
        const stillAlive = newEnemies.filter(e => e.isAlive);
        
        if (stillAlive.length === 0) {
          setMessages([{icon: Trophy, text: "Győzelem! Minden ellenséget legyőztél!"}]);
          setTimeout(() => onCombatStatusChange(CombatStatus.WIN), 2000);
        } else if (playerStats.health - finalDamage <= 0) {
          setMessages([{icon: Skull, text: "Vereség... Az életerőd elfogyott."}]);
          setTimeout(() => onCombatStatusChange(CombatStatus.DEATH), 2000);
        } else {
          // New round
          setProcessedEnemiesThisRound(new Set());
          setFirstEnemyThisRound(null);
          setRound(prev => prev + 1);
          setMessages([{icon: Swords, text: `${round + 1}. kör kezdődik!`}]);
          setIsProcessing(false);
          onCombatStatusChange(CombatStatus.IN_PROGRESS);
        }
      }, 500);
    } else {
      // Continue this round
      setIsProcessing(false);
      onCombatStatusChange(CombatStatus.IN_PROGRESS);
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
          extraMessage = `SZERENCSÉD volt! Komoly sebet ejtettél! (+2 további sebzés)`;
          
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
          extraMessage = `Balszerencse! Csak karcolás lett. (1 pont visszaadva)`;
        }
      } else {
        // Játékost sebezték
        if (success) {
          // SZERENCSÉD volt: csak 1 pont sebzés
          adjustedDamage = -1;
          extraMessage = `SZERENCSÉD volt! Elkerülted a teljes csapást! (1 pont kevesebb sebzés)`;
        } else {
          // Balszerencse: +1 további sebzés (összesen 3)
          adjustedDamage = 1;
          extraMessage = `Balszerencse! Komoly találat ért! (+1 további sebzés)`;
        }
        
        onPlayerDamage(luckTestState.damage + adjustedDamage);
      }
      
      setMessages(prev => [...prev, {icon: success ? Sparkles : Frown, text: extraMessage}]);
      
      setTimeout(() => {
        setLuckTestResult(null);
        setLuckTestState(null);
        setAutoUseLuck(false);
        finishCombatTurn(enemies, luckTestState.type === 'player_damaged' ? (luckTestState.damage + adjustedDamage) : 0);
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
      finishCombatTurn(enemies, luckTestState.type === 'player_damaged' ? luckTestState.damage : 0);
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

      {/* Combat Messages */}
      <div className="p-3 md:p-4 bg-muted/50 rounded-lg space-y-2">
        {messages.map((msg, idx) => {
          const IconComponent = msg.icon;
          return (
            <div key={idx} className="flex items-center gap-2 text-xs md:text-sm font-medium">
              <IconComponent className="w-4 h-4 flex-shrink-0" />
              <span>{msg.text}</span>
            </div>
          );
        })}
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
                  value={(playerStats.health / playerStats.maxHealth) * 100}
                  className="flex-1 h-1"
                />
                <span className="text-xs font-bold whitespace-nowrap">
                    {playerStats.health}/{playerStats.maxHealth}
                </span>
              </div>

              {currentCombatRoll && (
                <div className="space-y-2 border-t pt-2 mt-2">
                  <div className="text-xs text-muted-foreground text-center">Játékos dobása:</div>
                  <div className="text-center p-2 rounded bg-primary/20">
                    <div className="font-bold text-2xl text-primary">{currentCombatRoll.playerStrength}</div>
                    <div className="text-xs text-muted-foreground">
                      Dobás: {currentCombatRoll.playerRoll}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Enemies Column */}
        <div className="space-y-3 md:space-y-4">
          <div className="space-y-3">
            {enemies.map((enemy, index) => {
              const isProcessedThisRound = processedEnemiesThisRound.has(index);
              const isCurrentFight = currentCombatRoll?.enemyIndex === index;
              const isFirstEnemy = firstEnemyThisRound === null;
              const showAttackButtons = !isProcessedThisRound && (isFirstEnemy || firstEnemyThisRound === null);
              const showDefenseButtons = !isProcessedThisRound && !isFirstEnemy && firstEnemyThisRound !== null;
              
              return (
                <div
                  key={enemy.id}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    enemy.isAlive
                      ? isCurrentFight
                        ? "bg-destructive/20 border-destructive"
                        : isProcessedThisRound
                        ? "bg-muted/20 border-muted/50 opacity-60"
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

                      {currentCombatRoll && currentCombatRoll.enemyIndex === index && (
                        <div className="text-center py-1 bg-muted/50 rounded">
                          <div className="font-bold text-2xl text-destructive">
                            {currentCombatRoll.enemyStrength}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Dobás: {currentCombatRoll.enemyRoll}
                          </div>
                        </div>
                      )}

                      {/* Attack buttons - shown first or if not yet selected */}
                      {showAttackButtons && (
                        <div className="flex gap-2">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => fightEnemy(index, true, false)}
                            disabled={isProcessing || !enemy.isAlive}
                            className="flex-1"
                          >
                            <Sword className="w-4 h-4 mr-2" />
                            Támadás
                          </Button>
                          
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => fightEnemy(index, true, true)}
                            disabled={isProcessing || !enemy.isAlive || playerStats.luck <= 0}
                            className="flex-1"
                            title={playerStats.luck <= 0 ? "Nincs SZERENCSE pontod" : "Automatikus SZERENCSE próba támadáskor"}
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Szerencsés
                          </Button>
                        </div>
                      )}

                      {/* Defense buttons - shown after first enemy selected */}
                      {showDefenseButtons && (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fightEnemy(index, false, false)}
                            disabled={isProcessing || !enemy.isAlive}
                            className="flex-1"
                          >
                            <Shield className="w-4 h-4 mr-2" />
                            Védekezés
                          </Button>
                          
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => fightEnemy(index, false, true)}
                            disabled={isProcessing || !enemy.isAlive || playerStats.luck <= 0}
                            className="flex-1"
                            title={playerStats.luck <= 0 ? "Nincs SZERENCSE pontod" : "Automatikus SZERENCSE próba védekezéskor"}
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Szerencsés
                          </Button>
                        </div>
                      )}

                      {/* Processed indicator */}
                      {isProcessedThisRound && !isCurrentFight && (
                        <div className="text-center text-xs text-muted-foreground py-2">
                          ✓ Megküzdve ebben a körben
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
            })}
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
        💡 Először válassz egy ellenfelet, akit megtámadsz. A többivel szemben csak védekezel!
      </div>
    </Card>
  );
};

export default MultipleCombat;

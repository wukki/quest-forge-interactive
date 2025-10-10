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
  }>;
  playerStats: {
    health: number;
    skill: number;
  };
  onVictory: () => void;
  onDefeat: () => void;
  onPlayerDamage: (damage: number) => void;
}

const MultipleCombat = ({ 
  enemies: initialEnemies, 
  playerStats, 
  onVictory, 
  onDefeat,
  onPlayerDamage 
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
    playerRoll: number;
    playerStrength: number;
    enemyRolls: Array<{ index: number; roll: number; strength: number }>;
  } | null>(null);
  const [isAttacking, setIsAttacking] = useState(false);

  const aliveEnemies = enemies.filter(e => e.isAlive);

  const attackEnemy = (enemyIndex: number) => {
    if (isAttacking) return;
    
    setIsAttacking(true);
    setSelectedEnemyIndex(enemyIndex);
    
    // Játékos dobása
    const playerDiceRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const playerStrength = playerStats.skill + playerDiceRoll;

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

    setCombatRolls({
      playerRoll: playerDiceRoll,
      playerStrength,
      enemyRolls
    });

    setTimeout(() => {
      let newEnemies = [...enemies];
      let damageToPlayer = 0;
      let messages: string[] = [];

      // A kiválasztott ellenféllel való harc
      const selectedEnemyRoll = enemyRolls.find(r => r.index === enemyIndex);
      if (selectedEnemyRoll) {
        if (playerStrength > selectedEnemyRoll.strength) {
          // Játékos sebez
          newEnemies[enemyIndex].health -= 2;
          if (newEnemies[enemyIndex].health <= 0) {
            newEnemies[enemyIndex].isAlive = false;
            messages.push(`⚔️ Legyőzted ${newEnemies[enemyIndex].name}-t!`);
          } else {
            messages.push(`⚔️ Sebzést okoztál ${newEnemies[enemyIndex].name}-nak! (${newEnemies[enemyIndex].health}/${newEnemies[enemyIndex].maxHealth} ÉP)`);
          }
        } else if (selectedEnemyRoll.strength > playerStrength) {
          // Kiválasztott ellenség sebez
          damageToPlayer += 2;
          messages.push(`🛡️ ${newEnemies[enemyIndex].name} támadása talált!`);
        } else {
          // Egyenlő
          messages.push(`🔄 Kivédted ${newEnemies[enemyIndex].name} támadását!`);
        }
      }

      // A többi ellenség támadása
      enemyRolls.forEach(enemyRoll => {
        if (enemyRoll.index === enemyIndex) return; // A kiválasztott ellenséget már kezeltük
        
        const enemy = newEnemies[enemyRoll.index];
        if (!enemy.isAlive) return;

        // Csak támadóerő számítás, de nem sebez a játékos
        if (enemyRoll.strength > playerStrength) {
          // Az ellenség sebez
          damageToPlayer += 2;
          messages.push(`💢 ${enemy.name} támadása talált!`);
        } else {
          // Kivédve
          messages.push(`🛡️ Kivédted ${enemy.name} támadását.`);
        }
      });

      if (damageToPlayer > 0) {
        onPlayerDamage(damageToPlayer);
        messages.push(`💔 Összesen ${damageToPlayer} sebzést szenvedtél ebben a fordulóban.`);
      }

      setEnemies(newEnemies);
      setMessage(messages.join(" "));
      setRound(round + 1);

      // Győzelem/vereség ellenőrzése
      setTimeout(() => {
        const stillAlive = newEnemies.filter(e => e.isAlive);
        if (stillAlive.length === 0) {
          setMessage("🎉 Győzelem! Minden ellenséget legyőztél!");
          setTimeout(() => onVictory(), 2000);
        } else if (playerStats.health - damageToPlayer <= 0) {
          setMessage("💀 Vereség... Az életerőd elfogyott.");
          setTimeout(() => onDefeat(), 2000);
        } else {
          setCombatRolls(null);
          setSelectedEnemyIndex(null);
          setIsAttacking(false);
        }
      }, 1500);
    }, 800);
  };

  return (
    <Card className="p-6 space-y-6 border-2 border-destructive/50 shadow-2xl">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Skull className="w-6 h-6 text-destructive" />
          <h3 className="text-2xl font-bold text-destructive">Többszörös Harc!</h3>
          <Skull className="w-6 h-6 text-destructive" />
        </div>
        <Badge variant="destructive" className="text-sm">
          Kör #{round}
        </Badge>
      </div>

      {/* Combat Message */}
      <div className="p-4 bg-muted/50 rounded-lg text-center">
        <p className="text-sm font-medium">{message}</p>
      </div>

      {/* Dice Rolls */}
      {combatRolls && (
        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
          <div className="text-center p-3 bg-primary/10 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Te dobtál</p>
            <p className="text-3xl font-bold text-primary">{combatRolls.playerRoll}</p>
            <p className="text-xs text-muted-foreground mt-1">
              +{playerStats.skill} ügyesség = {combatRolls.playerStrength}
            </p>
          </div>
          <div className="space-y-2">
            {combatRolls.enemyRolls.map((enemyRoll) => {
              const enemy = enemies[enemyRoll.index];
              return (
                <div key={enemyRoll.index} className={`text-center p-2 rounded-lg ${
                  enemyRoll.index === selectedEnemyIndex ? 'bg-destructive/20' : 'bg-muted/50'
                }`}>
                  <p className="text-xs text-muted-foreground mb-1">
                    {enemy.name} {enemyRoll.index === selectedEnemyIndex ? '(támadott)' : ''}
                  </p>
                  <p className="text-xl font-bold text-destructive">{enemyRoll.roll}</p>
                  <p className="text-xs text-muted-foreground">
                    +{enemy.skill} ügyesség = {enemyRoll.strength}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Enemies Display */}
      <div className="space-y-3">
        <h4 className="font-semibold text-center">Ellenségek:</h4>
        {enemies.map((enemy, index) => (
          <div
            key={enemy.id}
            className={`p-4 rounded-lg border-2 transition-all ${
              enemy.isAlive
                ? "bg-card border-destructive/30 hover:border-destructive/60"
                : "bg-muted/30 border-muted opacity-50"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {enemy.isAlive ? (
                    <Sword className="w-5 h-5 text-destructive" />
                  ) : (
                    <Skull className="w-5 h-5 text-muted-foreground" />
                  )}
                  <span className="font-bold">
                    {enemy.name}
                    {!enemy.isAlive && " (Legyőzve)"}
                  </span>
                </div>
                <Badge variant="outline" className="text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  Ügyesség: {enemy.skill}
                </Badge>
              </div>

              {enemy.isAlive && (
                <>
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-destructive" />
                    <Progress
                      value={(enemy.health / enemy.maxHealth) * 100}
                      className="flex-1 h-2"
                    />
                    <span className="text-sm font-bold whitespace-nowrap">
                      {enemy.health}/{enemy.maxHealth}
                    </span>
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => attackEnemy(index)}
                    disabled={isAttacking || !enemy.isAlive}
                    className="w-full"
                  >
                    <Sword className="w-4 h-4 mr-2" />
                    Támadás
                  </Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="text-center text-xs text-muted-foreground">
        💡 Választott ellenféllel normál harc. A többi ellenséggel csak védekezel - ha erősebb a támadóerejük, sebeznek téged.
      </div>
    </Card>
  );
};

export default MultipleCombat;

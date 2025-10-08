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
  const [currentEnemyIndex, setCurrentEnemyIndex] = useState(0);
  const [round, setRound] = useState(1);
  const [message, setMessage] = useState("Több ellenség áll előtted! Válassz egyet, akit megtámadsz!");
  const [playerRoll, setPlayerRoll] = useState<number | null>(null);
  const [enemyRoll, setEnemyRoll] = useState<number | null>(null);
  const [isAttacking, setIsAttacking] = useState(false);

  const aliveEnemies = enemies.filter(e => e.isAlive);

  const attackEnemy = (enemyIndex: number) => {
    if (isAttacking) return;
    
    setIsAttacking(true);
    const enemy = enemies[enemyIndex];
    
    const playerAttackRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const enemyAttackRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;

    setPlayerRoll(playerAttackRoll);
    setEnemyRoll(enemyAttackRoll);

    const playerAttackStrength = playerStats.skill + playerAttackRoll;
    const enemyAttackStrength = enemy.skill + enemyAttackRoll;

    setTimeout(() => {
      let newEnemies = [...enemies];
      let damageToPlayer = 0;
      let newMessage = "";

      if (playerAttackStrength > enemyAttackStrength) {
        newEnemies[enemyIndex].health -= 2;
        if (newEnemies[enemyIndex].health <= 0) {
          newEnemies[enemyIndex].isAlive = false;
          newMessage = `⚔️ Legyőzted ${enemy.name}-t! `;
        } else {
          newMessage = `⚔️ Sebzést okoztál ${enemy.name}-nak! (${newEnemies[enemyIndex].health} ÉP) `;
        }
      } else if (enemyAttackStrength > playerAttackStrength) {
        damageToPlayer = 2;
        newMessage = `🛡️ ${enemy.name} támadása talált! Sebzést szenvedtél. `;
      } else {
        newMessage = `🔄 Holtverseny ${enemy.name}-val! `;
      }

      // Other alive enemies also attack
      const otherAliveEnemies = newEnemies.filter((e, i) => i !== enemyIndex && e.isAlive);
      otherAliveEnemies.forEach(otherEnemy => {
        const otherEnemyRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
        const otherEnemyStrength = otherEnemy.skill + otherEnemyRoll;
        
        // Simplified - they have a chance to hit based on their skill
        if (otherEnemyStrength > playerStats.skill + 4) {
          damageToPlayer += 2;
          newMessage += `💢 ${otherEnemy.name} is támadott és talált! `;
        }
      });

      if (damageToPlayer > 0) {
        onPlayerDamage(damageToPlayer);
      }

      setEnemies(newEnemies);
      setMessage(newMessage);
      setRound(round + 1);

      // Check victory/defeat conditions
      setTimeout(() => {
        const stillAlive = newEnemies.filter(e => e.isAlive);
        if (stillAlive.length === 0) {
          setMessage("🎉 Győzelem! Minden ellenséget legyőztél!");
          setTimeout(() => onVictory(), 2000);
        } else if (playerStats.health - damageToPlayer <= 0) {
          setMessage("💀 Vereség... Az ellenségek legyőztek.");
          setTimeout(() => onDefeat(), 2000);
        } else {
          setPlayerRoll(null);
          setEnemyRoll(null);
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
      {playerRoll !== null && enemyRoll !== null && (
        <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-2">
          <div className="text-center p-3 bg-primary/10 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Te dobtál</p>
            <p className="text-3xl font-bold text-primary">{playerRoll}</p>
            <p className="text-xs text-muted-foreground mt-1">
              +{playerStats.skill} ügyesség = {playerRoll + playerStats.skill}
            </p>
          </div>
          <div className="text-center p-3 bg-destructive/10 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Ellenség dobott</p>
            <p className="text-3xl font-bold text-destructive">{enemyRoll}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Összesen: {enemyRoll + enemies[currentEnemyIndex]?.skill}
            </p>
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
        💡 Támadj egyet, de vigyázz - a többi ellenség is támadhat téged!
      </div>
    </Card>
  );
};

export default MultipleCombat;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sword, Shield, Heart, Dices } from "lucide-react";

interface CombatProps {
  enemy: {
    name: string;
    health: number;
    skill: number;
  };
  playerStats: {
    health: number;
    maxHealth: number;
    skill: number;
  };
  onVictory: () => void;
  onDefeat: () => void;
  onPlayerDamage: (damage: number) => void;
}

const Combat = ({ 
  enemy: initialEnemy, 
  playerStats, 
  onVictory, 
  onDefeat,
  onPlayerDamage 
}: CombatProps) => {
  const [enemyHealth, setEnemyHealth] = useState(initialEnemy.health);
  const [round, setRound] = useState(1);
  const [message, setMessage] = useState("A harc megkezdődött!");
  const [playerRoll, setPlayerRoll] = useState<number | null>(null);
  const [enemyRoll, setEnemyRoll] = useState<number | null>(null);
  const [playerAttackStrength, setPlayerAttackStrength] = useState<number | null>(null);
  const [enemyAttackStrength, setEnemyAttackStrength] = useState<number | null>(null);
  const [isAttacking, setIsAttacking] = useState(false);

  const attack = () => {
    if (isAttacking) return;
    
    setIsAttacking(true);
    
    // 1. Dobj két kockával az ellenfelnek
    const enemyDiceRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const enemyStrength = initialEnemy.skill + enemyDiceRoll;
    
    // 2. Dobj két kockával a játékosnak
    const playerDiceRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
    const playerStrength = playerStats.skill + playerDiceRoll;

    setPlayerRoll(playerDiceRoll);
    setEnemyRoll(enemyDiceRoll);
    setPlayerAttackStrength(playerStrength);
    setEnemyAttackStrength(enemyStrength);

    setTimeout(() => {
      let newMessage = "";
      let damageToPlayer = 0;
      let newEnemyHealth = enemyHealth;

      // 3. Összehasonlítás
      if (playerStrength > enemyStrength) {
        // 4. A játékos sebzett
        newEnemyHealth = enemyHealth - 2;
        setEnemyHealth(newEnemyHealth);
        newMessage = `⚔️ Sikeres támadás! Sebzést okoztál az ellenségnek. (${newEnemyHealth}/${initialEnemy.health} ÉP)`;
      } else if (enemyStrength > playerStrength) {
        // 5. Az ellenség sebzett
        damageToPlayer = 2;
        onPlayerDamage(damageToPlayer);
        newMessage = `🛡️ Az ellenség támadása talált! 2 sebzést szenvedtél.`;
      } else {
        // Egyenlő - kivédve
        newMessage = `🔄 Kivédtétek egymás csapását!`;
      }

      setMessage(newMessage);
      setRound(round + 1);

      // 6-7. Győzelem/vereség ellenőrzése
      setTimeout(() => {
        if (newEnemyHealth <= 0) {
          setMessage(`🎉 Győzelem! Legyőzted ${initialEnemy.name}-t!`);
          setTimeout(() => onVictory(), 2000);
        } else if (playerStats.health - damageToPlayer <= 0) {
          setMessage("💀 Vereség... Az életerőd elfogyott.");
          setTimeout(() => onDefeat(), 2000);
        } else {
          setPlayerRoll(null);
          setEnemyRoll(null);
          setPlayerAttackStrength(null);
          setEnemyAttackStrength(null);
          setIsAttacking(false);
        }
      }, 1500);
    }, 800);
  };

  return (
    <Card className="p-4 md:p-6 space-y-4 md:space-y-6 border-2 border-destructive/50 shadow-2xl">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Sword className="w-5 h-5 md:w-6 md:h-6 text-destructive" />
          <h3 className="text-xl md:text-2xl font-bold text-destructive">Harc!</h3>
          <Sword className="w-5 h-5 md:w-6 md:h-6 text-destructive" />
        </div>
        <Badge variant="destructive" className="text-xs md:text-sm">
          {round}. Forduló
        </Badge>
      </div>

      {/* Combat Message */}
      <div className="p-3 md:p-4 bg-muted/50 rounded-lg text-center">
        <p className="text-xs md:text-sm font-medium">{message}</p>
      </div>

      {/* Combat Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        {/* Player Column */}
        <Card className="p-3 md:p-4 border-2 border-primary/50">
          <h4 className="font-semibold mb-3 text-center flex items-center justify-center gap-2">
            <Shield className="w-4 h-4" />
            Te
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Ügyesség:</span>
              <span className="font-bold">{playerStats.skill}</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-primary" />
                <Progress
                  value={(playerStats.health / playerStats.maxHealth) * 100}
                  className="flex-1 h-2"
                />
              </div>
              <div className="text-sm font-bold text-center">
                {playerStats.health}/{playerStats.maxHealth}
              </div>
            </div>
            {playerRoll !== null && (
              <div className="text-center pt-2 border-t mt-2">
                <div className="text-xs text-muted-foreground">Dobás</div>
                <div className="font-bold text-2xl text-primary">{playerRoll}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Támadóerő: {playerAttackStrength}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Enemy Column */}
        <Card className="p-3 md:p-4 border-2 border-destructive/50">
          <h4 className="font-semibold mb-3 text-center flex items-center justify-center gap-2">
            <Sword className="w-4 h-4 text-destructive" />
            {initialEnemy.name}
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Ügyesség:</span>
              <span className="font-bold">{initialEnemy.skill}</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-destructive" />
                <Progress
                  value={(enemyHealth / initialEnemy.health) * 100}
                  className="flex-1 h-2"
                />
              </div>
              <div className="text-sm font-bold text-center">
                {enemyHealth}/{initialEnemy.health}
              </div>
            </div>
            {enemyRoll !== null && (
              <div className="text-center pt-2 border-t mt-2">
                <div className="text-xs text-muted-foreground">Dobás</div>
                <div className="font-bold text-2xl text-destructive">{enemyRoll}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Támadóerő: {enemyAttackStrength}
                </div>
              </div>
            )}
            <Button
              variant="destructive"
              size="sm"
              onClick={attack}
              disabled={isAttacking}
              className="w-full mt-2"
            >
              <Sword className="w-4 h-4 mr-2" />
              Támadás
            </Button>
          </div>
        </Card>
      </div>

      <div className="text-center text-xs text-muted-foreground">
        💡 A nagyobb támadóerő sebez 2 életerő pontot
      </div>
    </Card>
  );
};

export default Combat;

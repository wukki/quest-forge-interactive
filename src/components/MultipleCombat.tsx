import {useState} from "react";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
import {Progress} from "@/components/ui/progress";
import {Badge} from "@/components/ui/badge";
import {Clover, Frown, Heart, HeartCrack, Shield, Skull, Sword, Swords, Trophy} from "lucide-react";
import {CombatStatus} from "@/types/CombatStatus.ts";

interface MultipleCombatProps {
    enemies: Enemy[];
    playerStats: PlayerStats;
    onCombatStatusChange: (status: CombatStatus) => void;
    onPlayerDamage: (damage: number) => void;
    onLuckChange?: (change: number) => void;
    martialArt?: MartialArt;
}

interface CombatMessage {
    icon: any,
    text: string,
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
    const message = enemies.length == 1 ? "A harc megkezdődött!" : "Több ellenség áll előtted! Válassz egyet, akit megtámadsz!";
    const [messages, setMessages] = useState<CombatMessage[]>([{icon: Swords, text: message}]);
    const [isProcessing, setIsProcessing] = useState(false);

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

    function roll1D6() {
        return Math.floor(Math.random() * 6) + 1;
    }

    const fightEnemy = (enemyIndex: number, isAttack: boolean, withLuck: boolean = false) => {
        if (isProcessing) return;

        setIsProcessing(true);

        const enemy = enemies[enemyIndex];

        // Dobások
        const enemyRoll = roll1D6() + roll1D6();
        const playerRoll = roll1D6() + roll1D6();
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
            const newEnemies = [...enemies];
            const combatMessages: CombatMessage[] = [];
            let damageToPlayer = 0;
            const playerHitEnemy = playerStrength > enemyStrength;
            const playerWasDamaged = enemyStrength > playerStrength;

            if (isAttack) {
                // TÁMADÁS
                if (playerHitEnemy) {
                    // Játékos sebez
                    newEnemies[enemyIndex].health -= 2;
                    if (newEnemies[enemyIndex].health <= 0) {
                        newEnemies[enemyIndex].isAlive = false;
                        combatMessages.push({icon: Skull, text: `Legyőzted ${enemy.name}-t!`});
                    } else {
                        combatMessages.push({
                            icon: Swords,
                            text: `Sebzést okoztál ${enemy.name}-nak! (${newEnemies[enemyIndex].health}/${newEnemies[enemyIndex].maxHealth} ÉP)`
                        });
                    }
                } else if (playerWasDamaged) {
                    // Ellenség sebez
                    damageToPlayer = 2;
                    combatMessages.push({icon: HeartCrack, text: `${enemy.name} sebzést okozott neked!`});
                } else {
                    // Egyenlő
                    combatMessages.push({icon: Shield, text: `Kivédted ${enemy.name} támadását!`});
                }
            } else {
                // VÉDEKEZÉS
                if (playerWasDamaged) {
                    // Ellenség sebez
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

                    setTimeout(() => {
                        const luckRoll = roll1D6() + roll1D6();
                        const success = luckRoll <= playerStats.luck;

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

                                setMessages(prev => [...prev, {icon: Clover, text: extraMessage}]);

                                setTimeout(() => {
                                    finishCombatTurn(updatedEnemies, 0);
                                }, 1000);
                            } else {
                                const updatedEnemies = [...newEnemies];
                                updatedEnemies[enemyIndex].health += 1;
                                setEnemies(updatedEnemies);
                                extraMessage = `Balszerencse! Csak karcolás lett. (1 pont visszaadva)`;

                                setMessages(prev => [...prev, {icon: Frown, text: extraMessage}]);

                                setTimeout(() => {
                                    finishCombatTurn(updatedEnemies, 0);
                                }, 1000);
                            }
                        }, 1000);
                    }, 1500);
                } else if (playerWasDamaged && damageToPlayer > 0) {
                    // Szerencsés védekezés - CSAK HA TALÁLAT ÉRTE A KARAKTERT

                    setTimeout(() => {
                        const luckRoll = roll1D6() + roll1D6();
                        const success = luckRoll <= playerStats.luck;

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

                            setMessages(prev => [...prev, {icon: success ? Clover : Frown, text: extraMessage}]);

                            setTimeout(() => {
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

    return (
        <Card className="p-4 md:p-6 space-y-4 md:space-y-6 border-2 border-destructive/50 shadow-2xl">
            <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                    <Skull className="w-5 h-5 md:w-6 md:h-6 text-destructive"/>
                    <h3 className="text-xl md:text-2xl font-bold text-destructive">
                        {aliveEnemies.length > 1 ? "Többszörös Harc!" : "Harc!"}
                    </h3>
                    <Skull className="w-5 h-5 md:w-6 md:h-6 text-destructive"/>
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
                            <IconComponent className="w-4 h-4 flex-shrink-0"/>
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
                                    <Shield className="w-4 h-4 text-primary"/>
                                    <span className="font-bold text-sm">Te</span>
                                </div>
                            </div>

                            <div className="flex justify-between text-sm">
                                <span>Ügyesség:</span>
                                <span className="font-bold">{playerStats.skill}</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <Heart className="w-3 h-3 text-primary"/>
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
                                        <div
                                            className="font-bold text-2xl text-primary">{currentCombatRoll.playerStrength}</div>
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
                                                    <Sword className="w-4 h-4 text-destructive"/>
                                                ) : (
                                                    <Skull className="w-4 h-4 text-muted-foreground"/>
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
                                                    <Heart className="w-3 h-3 text-destructive"/>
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
                                                            <Sword className="w-4 h-4 mr-2"/>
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
                                                            <Clover className="w-4 h-4 mr-2"/>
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
                                                            <Shield className="w-4 h-4 mr-2"/>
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
                                                            <Clover className="w-4 h-4 mr-2"/>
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

            <div className="text-center text-xs text-muted-foreground">
                💡 Először válassz egy ellenfelet, akit megtámadsz. A többivel szemben csak védekezel!
            </div>
        </Card>
    );
};

export default MultipleCombat;

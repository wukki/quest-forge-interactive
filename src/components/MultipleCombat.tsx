import {useState} from "react";
import {Card} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Clover, Frown, HeartCrack, Shield, Skull, Swords, Trophy} from "lucide-react";
import {CombatStatus} from "@/types/CombatStatus.ts";
import CombatCard from "@/components/CombatCard.tsx";
import {rollDices} from "@/utils/rollDice.ts";
import {ItemType} from "@/types/item-type.ts";

interface MultipleCombatProps {
    enemies: Enemy[];
    playerStats: PlayerStats;
    inventory: Item[];
    onCombatStatusChange: (status: CombatStatus) => void;
    onPlayerDamage: (damage: number) => void;
    onLuckChange?: (change: number) => void;
    martialArt?: MartialArt;
    onUseWeapon?: (weapon: Item) => void;
    activeWeapon?: Item | null;
    onNavigateToSection?: (sectionNumber: number) => void;
}

interface CombatMessage {
    icon: any,
    text: string,
}

const MultipleCombat = ({
                            enemies: initialEnemies,
                            playerStats,
                            inventory,
                            onCombatStatusChange,
                            onPlayerDamage,
                            onLuckChange,
                            martialArt,
                            onUseWeapon,
                            activeWeapon,
                            onNavigateToSection,
                        }: MultipleCombatProps) => {
    const [enemies, setEnemies] = useState<Enemy[]>(() => {
        const mappedEnemies = initialEnemies.map((enemy: any, index: number) => {
            // Apply martial art skill penalty if applicable
            const hasPenalty = enemy.required_martial_art_for_penalty && 
                               martialArt?.name === enemy.required_martial_art_for_penalty;
            const adjustedSkill = hasPenalty 
                ? Math.max(1, enemy.skill - (enemy.martial_art_skill_penalty || 0))
                : enemy.skill;
            
            return {
                index: index,
                name: enemy.name,
                health: enemy.health,
                maxHealth: enemy.health,
                escape_health: enemy.escape_health,
                skill: adjustedSkill,
                isAlive: true,
                requires_luck_test_on_hit: enemy.requires_luck_test_on_hit || false,
                luck_failure_section: enemy.luck_failure_section || undefined,
                required_martial_art_for_penalty: enemy.required_martial_art_for_penalty,
                martial_art_skill_penalty: enemy.martial_art_skill_penalty,
            };
        });
        return mappedEnemies;
    });
    const [round, setRound] = useState(1);
    
    // Generate initial messages including martial art effects
    const generateInitialMessages = (): CombatMessage[] => {
        const msgs: CombatMessage[] = [];
        const baseMessage = initialEnemies.length === 1 
            ? "A harc megkezdődött!" 
            : "Több ellenség áll előtted! Válassz egyet, akit megtámadsz!";
        msgs.push({icon: Swords, text: baseMessage});
        
        // Add martial art penalty messages
        initialEnemies.forEach((enemy: any) => {
            if (enemy.required_martial_art_for_penalty && 
                martialArt?.name === enemy.required_martial_art_for_penalty &&
                enemy.martial_art_skill_penalty > 0) {
                msgs.push({
                    icon: Shield, 
                    text: `${martialArt.name}: ${enemy.name} Ügyessége -${enemy.martial_art_skill_penalty}`
                });
            }
        });
        
        return msgs;
    };
    
    const [messages, setMessages] = useState<CombatMessage[]>(generateInitialMessages);
    const [isProcessing, setIsProcessing] = useState(false);

    // Track which enemies we've fought this round
    const [processedEnemiesThisRound, setProcessedEnemiesThisRound] = useState<Set<number>>(new Set());
    const [firstEnemyThisRound, setFirstEnemyThisRound] = useState<number | null>(null);
    const [playerRoll, setPlayerRoll] = useState<CombatRoll | null>(null);
    const [enemyRoll, setEnemyRoll] = useState<CombatRoll | null>(null);
    const aliveEnemies = enemies.filter(e => e.isAlive);

    const hasProtection = (): boolean => {
        return inventory.some(item => item.type === ItemType.protection && item.quantity > 0);
    };

    const fightEnemy = (enemyIndex: number, isAttack: boolean, withLuck: boolean = false) => {
        if (isProcessing) return;

        setIsProcessing(true);

        const enemy = enemies[enemyIndex];

        // Dobások
        const enemyRoll = rollDices(2);
        const playerRoll = rollDices(2);
        const enemyStrength = enemy.skill + enemyRoll;
        const weaponDamage = activeWeapon?.damage || 0;
        const playerStrength = playerStats.skill + playerRoll + weaponDamage;

        setPlayerRoll({roll: playerRoll, strength: playerStrength, index: null});
        setEnemyRoll({roll: enemyRoll, strength: enemyStrength, index: enemyIndex});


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
                        combatMessages.push({icon: Skull, text: `Legyőzted ${enemy.name}-t!${activeWeapon ? ` (${activeWeapon.name})` : ''}`});
                    } else {
                        combatMessages.push({
                            icon: Swords,
                            text: `Sebzést okoztál ${enemy.name}-nak!${activeWeapon ? ` (${activeWeapon.name})` : ''} (${newEnemies[enemyIndex].health}/${newEnemies[enemyIndex].maxHealth} ÉP)`
                        });
                    }
                    
                    // Fegyver használat kezelése
                    if (activeWeapon && onUseWeapon) {
                        onUseWeapon(activeWeapon);
                    }
                } else if (playerWasDamaged) {
                    // Ellenség sebez
                    damageToPlayer = hasProtection() ? 2 : 3;
                    combatMessages.push({icon: HeartCrack, text: `${enemy.name} sebzést okozott neked!${!hasProtection() ? ' (nincs védelem: +1 sebzés)' : ''}`});
                } else {
                    // Egyenlő
                    combatMessages.push({icon: Shield, text: `Kivédted ${enemy.name} támadását!`});
                }
            } else {
                // VÉDEKEZÉS
                if (playerWasDamaged) {
                    // Ellenség sebez
                    damageToPlayer = hasProtection() ? 2 : 3;
                    combatMessages.push({icon: HeartCrack, text: `${enemy.name} sebzést okozott neked!${!hasProtection() ? ' (nincs védelem: +1 sebzés)' : ''}`});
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
            
            // Szerencse próba ha az ellenség megköveteli ÉS a játékost találat érte
            if (isAttack && playerWasDamaged && damageToPlayer > 0 && enemy.requires_luck_test_on_hit && enemy.luck_failure_section) {
                setTimeout(() => {
                    if (playerStats.luck > 0) {
                        const luckRoll = rollDices(2);
                        const success = luckRoll <= playerStats.luck;
                        
                        if (onLuckChange) onLuckChange(-1);
                        
                        setTimeout(() => {
                            if (success) {
                                setMessages(prev => [...prev, {icon: Clover, text: "SZERENCSÉD volt! Harcolhatsz tovább!"}]);
                                setTimeout(() => {
                                    finishCombatTurn(newEnemies, damageToPlayer);
                                }, 1000);
                            } else {
                                setMessages(prev => [...prev, {icon: Frown, text: `Nincs SZERENCSÉD! Lapozz a ${enemy.luck_failure_section} fejezetre.`}]);
                                setTimeout(() => {
                                    if (onNavigateToSection) {
                                        onNavigateToSection(enemy.luck_failure_section!);
                                    }
                                }, 2000);
                            }
                        }, 1000);
                    } else {
                        setMessages(prev => [...prev, {icon: Frown, text: `Nincs SZERENCSÉD! Lapozz a ${enemy.luck_failure_section} fejezetre.`}]);
                        setTimeout(() => {
                            if (onNavigateToSection) {
                                onNavigateToSection(enemy.luck_failure_section!);
                            }
                        }, 2000);
                    }
                }, 1500);
                return; // Ne folytassuk a szokásos szerencse próbákat
            }

            // Automatikus szerencse használat
            if (withLuck && playerStats.luck > 0) {
                if (isAttack && playerHitEnemy) {
                    // Szerencsés támadás

                    setTimeout(() => {
                        const luckRoll = rollDices(2);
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
                        const luckRoll = rollDices(2);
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
        setPlayerRoll(null);
        setEnemyRoll(null);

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
                    #{round} Kör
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
                        <CombatCard
                            character={{
                                type: "hero",
                                name: "Te",
                                skill: playerStats.skill,
                                health: playerStats.health,
                                maxHealth: playerStats.maxHealth,
                                isAlive: playerStats.health > 0
                            }}
                            characterRoll={playerRoll}
                            activeWeapon={activeWeapon}/>
                </div>

                {/* Enemies Column */}
                <div className="space-y-3 md:space-y-4">
                    <div className="space-y-3">
                        {enemies.map((enemy, index) => {

                            return (
                                    <CombatCard
                                        key={enemy.index}
                                        character={{
                                            type: "enemy",
                                            name: enemy.name,
                                            skill: enemy.skill,
                                            health: enemy.health,
                                            maxHealth: enemy.maxHealth,
                                            isAlive: enemy.isAlive,
                                            index: index,
                                        }}
                                        characterRoll={enemyRoll}
                                        playerLuck={playerStats.luck}
                                        processedEnemiesThisRound={processedEnemiesThisRound}
                                        firstEnemyThisRound={firstEnemyThisRound}
                                        fightEnemy={(enemyIndex, isAttack, withLuck) => fightEnemy(enemyIndex, isAttack, withLuck)}/>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="text-center text-xs text-muted-foreground">
                💡{aliveEnemies.length > 1 ? "Először válassz egy ellenfelet, akit megtámadsz. A többivel szemben csak védekezel!" : "Támadd meg az ellenfeled!"}
            </div>
        </Card>
    );
};

export default MultipleCombat;

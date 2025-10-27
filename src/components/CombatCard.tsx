import {Clover, Heart, Shield, Sword} from "lucide-react";
import {Progress} from "@/components/ui/progress.tsx";
import Icon from "@/components/Icon.tsx";
import {Button} from "@/components/ui/button.tsx";

interface Character {
    type: "hero" | "enemy",
    name: string,
    skill: number,
    health: number,
    maxHealth: number,
    isAlive?: boolean
    index?: number
}

interface CombatCardProps {
    character: Character,
    characterRoll: CombatRoll
    playerLuck?: number
    processedEnemiesThisRound?: Set<number>
    firstEnemyThisRound?: number
    isProcessing?: boolean
    fightEnemy?: (enemyIndex: number, isAttack: boolean, withLuck: boolean) => void;
    activeWeapon?: Item | null;
}

const CombatCard = ({
                        character,
                        characterRoll,
                        playerLuck,
                        processedEnemiesThisRound,
                        firstEnemyThisRound,
                        isProcessing,
                        fightEnemy,
                        activeWeapon
                    }: CombatCardProps) => {
    const characterIsHero = character.type == "hero";
    const iconType = characterIsHero ? "hős" : character.isAlive ? "élő" : "halott";
    const isProcessedThisRound = processedEnemiesThisRound && processedEnemiesThisRound.has(character.index);
    const isCurrentFight = characterRoll?.index === character.index;
    const isFirstEnemy = firstEnemyThisRound === null;
    const showAttackButtons = !isProcessedThisRound && (isFirstEnemy || firstEnemyThisRound === null);
    const showDefenseButtons = !isProcessedThisRound && !isFirstEnemy && firstEnemyThisRound !== null;
    const heroClass = "p-3 rounded-lg border-2 bg-card border-primary/50";
    const enemyClass = `p-3 rounded-lg border-2 transition-all ${
        character.isAlive
            ? isCurrentFight
                ? "bg-destructive/20 border-destructive"
                : isProcessedThisRound
                    ? "bg-muted/20 border-muted/50 opacity-60"
                    : "bg-card border-destructive/30"
            : "bg-muted/30 border-muted opacity-50"
    }`;

    return <div
        className={characterIsHero ? heroClass : enemyClass}>
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Icon type={iconType}/>
                    <span className="font-bold text-sm">{character.name}{!character.isAlive && " (Legyőzve)"}</span>
                </div>
            </div>

            <div className="flex justify-between text-sm">
                <span>Ügyesség:</span>
                <span className="font-bold">{character.skill}{activeWeapon && characterIsHero ? ` +${activeWeapon.damage}` : ''}</span>
            </div>
            
            {activeWeapon && characterIsHero && (
                <div className="text-xs text-primary font-semibold p-2 bg-primary/10 rounded">
                    🗡️ {activeWeapon.name} ({activeWeapon.damage} sebzés)
                </div>
            )}

            <div className="flex items-center gap-2">
                <Heart className="w-3 h-3 text-destructive"/>
                <Progress className="flex-1 h-1"
                          value={(character.health / character.maxHealth) * 100}
                />
                <span className="text-xs font-bold whitespace-nowrap">{character.health}/{character.maxHealth}</span>
            </div>

            {character.isAlive && (
                <>
                    {characterRoll && (characterRoll.index === character.index || characterIsHero) && (
                        <div className="space-y-2 border-t pt-2 mt-2">
                            <div className="text-center p-2 rounded bg-primary/20">
                                <div
                                    className="font-bold text-2xl text-primary">{characterRoll.strength}</div>
                                <div className="text-xs text-muted-foreground">
                                    Dobás: {characterRoll.roll}
                                </div>
                            </div>
                        </div>
                    )}
                    {/* Attack buttons - shown first or if not yet selected */}
                    {!characterRoll && showAttackButtons && (
                        <div className="flex gap-2">
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => fightEnemy(character.index, true, false)}
                                disabled={isProcessing || !character.isAlive}
                                className="flex-1"
                            >
                                <Sword className="w-4 h-4 mr-2"/>
                                Támadás
                            </Button>

                            <Button
                                variant="default"
                                size="sm"
                                onClick={() => fightEnemy(character.index, true, true)}
                                disabled={isProcessing || !character.isAlive || playerLuck <= 0}
                                className="flex-1"
                                title={playerLuck <= 0 ? "Nincs SZERENCSE pontod" : "Automatikus SZERENCSE próba támadáskor"}
                            >
                                <Clover className="w-4 h-4 mr-2"/>
                                Szerencsés
                            </Button>
                        </div>
                    )}

                    {/* Defense buttons - shown after first enemy selected */}
                    {!characterRoll && showDefenseButtons && !characterIsHero && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => fightEnemy(character.index, false, false)}
                                disabled={isProcessing || !character.isAlive}
                                className="flex-1"
                            >
                                <Shield className="w-4 h-4 mr-2"/>
                                Védekezés
                            </Button>

                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => fightEnemy(character.index, false, true)}
                                disabled={isProcessing || !character.isAlive || playerLuck <= 0}
                                className="flex-1"
                                title={playerLuck <= 0 ? "Nincs SZERENCSE pontod" : "Automatikus SZERENCSE próba védekezéskor"}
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
};

export default CombatCard;

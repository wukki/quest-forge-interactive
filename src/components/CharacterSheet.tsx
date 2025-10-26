import {Card} from "@/components/ui/card";
import {Backpack, Sparkles, Info} from "lucide-react";
import StatInfo from "@/components/StatInfo.tsx";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {CombatStatus} from "@/types/CombatStatus.ts";

interface CharacterSheetProps {
    playerStats: PlayerStats;
    inventory: Item[];
    selectedMartialArt?: MartialArt | null;
    combatStatus?: CombatStatus | null;
    onUseFood?: () => void;
    onSelectWeapon?: (weapon: Item) => void;
    activeWeapon?: Item | null;
}

const CharacterSheet = ({playerStats, inventory, selectedMartialArt, combatStatus, onUseFood, onSelectWeapon, activeWeapon}: CharacterSheetProps) => {

    const martialArtName = selectedMartialArt?.name;
    const isCombatActive = combatStatus === CombatStatus.IN_PROGRESS;

    const martialArtDetails = selectedMartialArt !== null
        ? selectedMartialArt
        : null;

    const items = inventory.filter(item => item.type !== 'gold' && item.type !== 'food');
    const gold = inventory.find(item => item.type === 'gold');
    const food = inventory.find(item => item.type === 'food');
    return (
        <Card className="p-6 shadow-lg sticky top-20">
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h3 className="text-xl font-bold mb-2">Karakterlap</h3>
                </div>

                {/* Stats */}
                <div className="space-y-4">
                    <StatInfo
                        title={"Életerő"}
                        actualValue={playerStats.health}
                        maxValue={playerStats.maxHealth}
                    />
                    <StatInfo
                        title={"Ügyesség"}
                        actualValue={playerStats.skill}
                        maxValue={playerStats.maxSkill}
                    />
                    <StatInfo
                        title={"Szerencse"}
                        actualValue={playerStats.luck}
                        maxValue={playerStats.maxLuck}
                    />
                    <StatInfo
                        title={"Becsület"}
                        actualValue={playerStats.honor}
                        maxValue={playerStats.maxHonor}
                    />
                </div>

                {/* Martial Art */}
                {martialArtName && (
                    <div className="border-t pt-4 space-y-3">
                        <h4 className="font-semibold text-sm mb-3">Különleges képesség</h4>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center justify-between cursor-help">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-4 h-4 text-primary"/>
                                            <span className="text-sm">{martialArtName}</span>
                                            <Info className="w-3 h-3 text-muted-foreground"/>
                                        </div>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                    <p className="text-sm">{martialArtDetails?.description}</p>
                                    {(martialArtDetails?.skillBonus || martialArtDetails?.healthBonus || martialArtDetails?.luckBonus) && (
                                        <div className="mt-2 text-xs text-muted-foreground">
                                            {martialArtDetails.skillBonus && <div>+{martialArtDetails.skillBonus} Ügyesség</div>}
                                            {martialArtDetails.healthBonus && <div>+{martialArtDetails.healthBonus} Életerő</div>}
                                            {martialArtDetails.luckBonus && <div>+{martialArtDetails.luckBonus} Szerencse</div>}
                                        </div>
                                    )}
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                )}

                {/* Resources */}
                <div className="border-t pt-4 space-y-3">
                    <h4 className="font-semibold text-sm mb-3">Erőforrások</h4>
                    <StatInfo
                        title={"Arany"}
                        actualValue={gold.quantity}
                    />
                    <StatInfo
                        title={"Élelem"}
                        actualValue={food.quantity}
                        onClick={onUseFood}
                        disabled={isCombatActive || food.quantity <= 0 || playerStats.health >= playerStats.maxHealth}
                    />
                </div>


                {/* Inventory */}
                {items.length > 0 && (
                    <div className="border-t pt-4">
                        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                            <Backpack className="w-4 h-4"/>
                            Felszerelés ({items.length})
                        </h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                            <TooltipProvider>
                                {items.filter(value => value.type !== 'food' && value.type !== 'gold')
                                    .map((item, index) => {
                                        const hasDetails = (item.type === 'weapon' && item.damage !== undefined) || 
                                                         (item.type === 'tool' && item.modifiers);
                                        const isWeapon = item.type === 'weapon';
                                        const isActive = activeWeapon?.name === item.name;
                                        const canUseWeapon = isWeapon && isCombatActive && item.quantity > 0;
                                        
                                        const itemContent = (
                                            <div
                                                key={index}
                                                onClick={canUseWeapon && onSelectWeapon ? () => onSelectWeapon(item) : undefined}
                                                className={`p-2 rounded-md text-sm flex items-center justify-between ${
                                                    canUseWeapon ? 'cursor-pointer hover:bg-primary/20 transition-colors' : 'cursor-help'
                                                } ${isActive ? 'bg-primary/30 border border-primary' : 'bg-muted/50'}`}
                                            >
                                                <span>{item.quantity} x {item.name}</span>
                                                {hasDetails && <Info className="w-3 h-3 text-muted-foreground"/>}
                                            </div>
                                        );

                                        if (!hasDetails) return itemContent;

                                        return (
                                            <Tooltip key={index}>
                                                <TooltipTrigger asChild>
                                                    {itemContent}
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    {item.type === 'weapon' && item.damage !== undefined && (
                                                        <p className="text-sm">Sebzés: {item.damage}</p>
                                                    )}
                                                    {item.type === 'tool' && item.modifiers && (
                                                        <div className="text-sm space-y-1">
                                                            {item.modifiers.maxSkill && <div>+{item.modifiers.maxSkill} Ügyesség</div>}
                                                            {item.modifiers.maxHealth && <div>+{item.modifiers.maxHealth} Életerő</div>}
                                                            {item.modifiers.maxLuck && <div>+{item.modifiers.maxLuck} Szerencse</div>}
                                                        </div>
                                                    )}
                                                </TooltipContent>
                                            </Tooltip>
                                        );
                                    })}
                            </TooltipProvider>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default CharacterSheet;

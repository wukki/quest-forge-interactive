import {Card} from "@/components/ui/card";
import {Backpack, Info, Sparkles} from "lucide-react";
import StatInfo from "@/components/StatInfo.tsx";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,} from "@/components/ui/tooltip";
import {CombatStatus} from "@/types/CombatStatus.ts";
import Icon from "@/components/Icon.tsx";
import {ItemType} from "@/types/item-type.ts";

interface CharacterSheetProps {
    playerStats: PlayerStats;
    inventory: Item[];
    selectedMartialArt?: MartialArt | null;
    combatStatus?: CombatStatus | null;
    onUseFood?: (food: Item) => void;
    onSelectWeapon?: (weapon: Item) => void;
    activeWeapon?: Item | null;
}


const CharacterSheet = ({playerStats, inventory, selectedMartialArt, combatStatus, onUseFood, onSelectWeapon, activeWeapon}: CharacterSheetProps) => {

    const martialArtName = selectedMartialArt?.name;
    const isCombatActive = combatStatus === CombatStatus.IN_PROGRESS || combatStatus === CombatStatus.ESCAPE;

    const martialArtDetails = selectedMartialArt !== null
        ? selectedMartialArt
        : null;

    const items = inventory.filter(item => item.type !== ItemType.gold && item.type !== ItemType.food);
    const gold = inventory.find(item => item.type === ItemType.gold);
    const foods = inventory.filter(item => item.type === ItemType.food);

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
                        <div className="p-2 rounded-md text-sm flex items-center justify-between">
                            <div className="flex items-center justify-between gap-1">
                                <Sparkles className="w-4 h-4 text-primary"/>
                                <span className="text-sm">{martialArtName}</span>
                            </div>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="flex items-center justify-start">
                                            <div className="flex items-center gap-2">
                                                <Info className="w-3 h-3 text-muted-foreground"/>
                                            </div>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-xs">
                                        <p className="text-sm">{martialArtDetails?.description}</p>
                                        {(martialArtDetails?.skillBonus || martialArtDetails?.healthBonus || martialArtDetails?.luckBonus) && (
                                            <div className="mt-2 text-xs text-muted-foreground">
                                                {martialArtDetails.skillBonus &&
                                                    <div>+{martialArtDetails.skillBonus} Ügyesség</div>}
                                                {martialArtDetails.healthBonus &&
                                                    <div>+{martialArtDetails.healthBonus} Életerő</div>}
                                                {martialArtDetails.luckBonus &&
                                                    <div>+{martialArtDetails.luckBonus} Szerencse</div>}
                                            </div>
                                        )}
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                    </div>
                )}

                {/* Resources */}
                <div className="border-t pt-4 space-y-3">
                    <h4 className="font-semibold text-sm mb-3">Erőforrások</h4>
                    <div className="p-2 rounded-md text-sm">
                        <StatInfo
                            title={"Arany"}
                            actualValue={gold?.quantity || 0}
                        />
                    </div>
                    {foods.map(food => {
                        return (<div className="p-2 rounded-md bg-muted/50 text-sm">
                            <StatInfo
                                title={food.name}
                                actualValue={food?.quantity || 0}
                                onClick={() => onUseFood(food)}
                                disabled={isCombatActive || (food?.quantity || 0) <= 0 || playerStats.health >= playerStats.maxHealth}
                            />
                        </div>)
                    })}
                </div>

                {/* Inventory */}
                {items.length > 0 && (
                    <div className="border-t pt-4">
                        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                            <Backpack className="w-4 h-4"/>
                            Felszerelés ({items.length})
                        </h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                            {items.map((item, index) => {
                                const hasDetails = (item.type === ItemType.weapon && item.damage !== undefined);
                                const isWeapon = item.type === ItemType.weapon;
                                const isActiveWeapon = activeWeapon?.name === item.name;
                                const canUseWeapon = isCombatActive && isWeapon && item.quantity > 0 && onSelectWeapon;

                                return <div
                                    key={index}
                                    className={`p-2 rounded-md text-sm flex items-center justify-between transition-all ${
                                        isActiveWeapon
                                            ? 'bg-primary text-primary-foreground border-2 border-primary shadow-md'
                                            : canUseWeapon
                                                ? 'bg-muted/50 cursor-pointer hover:bg-primary/20 hover:border-primary/50 border-2 border-transparent'
                                                : 'bg-muted/50'
                                    }`}
                                    onClick={() => canUseWeapon && onSelectWeapon(isActiveWeapon ? null : item)}
                                >
                                    <div className="flex items-center justify-between gap-1">
                                        <Icon type={item.type}/><span>{item.name} x {item.quantity}</span>
                                    </div>
                                    {hasDetails && <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div className="flex items-center justify-start">
                                                    <div className="flex items-center gap-2">
                                                        <Info className="w-3 h-3 text-muted-foreground"/>
                                                    </div>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                {item.type === ItemType.weapon && item.damage !== undefined && (
                                                    <p className="text-sm">Sebzés: {item.damage}</p>
                                                )}
                                                {item.type === ItemType.tool && item.modifiers && (
                                                    <div className="text-sm space-y-1">
                                                        {item.modifiers.maxSkill &&
                                                            <div>+{item.modifiers.maxSkill} Ügyesség</div>}
                                                        {item.modifiers.maxHealth &&
                                                            <div>+{item.modifiers.maxHealth} Életerő</div>}
                                                        {item.modifiers.maxLuck &&
                                                            <div>+{item.modifiers.maxLuck} Szerencse</div>}
                                                    </div>
                                                )}
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>}
                                </div>
                            })}
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default CharacterSheet;

import {Card} from "@/components/ui/card";
import {Backpack, Sparkles} from "lucide-react";
import StatInfo from "@/components/StatInfo.tsx";

interface CharacterSheetProps {
    playerStats: PlayerStats;
    inventory: Item[];
    selectedMartialArt?: MartialArt | null;
}

const CharacterSheet = ({playerStats, inventory, selectedMartialArt}: CharacterSheetProps) => {

    const martialArtName = selectedMartialArt?.name;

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
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary"/>
                                <span className="text-sm">{martialArtName}</span>
                            </div>
                        </div>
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
                            {items.filter(value => value.type !== 'food' && value.type !== 'gold')
                                .map((item, index) => {
                                    return (
                                        <div
                                            key={index}
                                            className="p-2 rounded-md bg-muted/50 text-sm"
                                        >
                                            {item.quantity} x {item.name}
                                            {item.type === 'weapon' && item.damage !== undefined && (
                                                <span className="text-muted-foreground"> (S: {item.damage})</span>
                                            )}
                                            {item.type === 'tool' && item.modifiers && (
                                                <span className="text-muted-foreground">
                        {item.modifiers.maxSkill && ` +${item.modifiers.maxSkill} Skill`}
                                                    {item.modifiers.maxHealth && ` +${item.modifiers.maxHealth} HP`}
                                                    {item.modifiers.maxLuck && ` +${item.modifiers.maxLuck} Luck`}
                      </span>
                                            )}
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default CharacterSheet;

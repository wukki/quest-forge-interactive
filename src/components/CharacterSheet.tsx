import {Card} from "@/components/ui/card";
import {Progress} from "@/components/ui/progress";
import {Apple, Backpack, Clover, Coins, Heart, Scroll, Sparkles, Zap} from "lucide-react";
import StatInfo from "@/components/StatInfo.tsx";

interface CharacterSheetProps {
  playerStats: PlayerStats;
  inventory: (InventoryItem)[];
  selectedMartialArt?: MartialArt | null;
}

const CharacterSheet = ({ playerStats, inventory, selectedMartialArt }: CharacterSheetProps) => {
  const healthPercent = (playerStats.health / playerStats.maxHealth) * 100;
  const skillPercent = (playerStats.skill / playerStats.maxSkill) * 100;
  const luckPercent = (playerStats.luck / playerStats.maxLuck) * 100;
  const honorPercent = (playerStats.honor / playerStats.maxHonor) * 100;

  const martialArtName = selectedMartialArt?.name;

  const martialArtDetails = typeof selectedMartialArt === 'object' && selectedMartialArt !== null
    ? selectedMartialArt
    : null;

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
                <Sparkles className="w-4 h-4 text-primary" />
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
                actualValue={playerStats.gold}
            />
            <StatInfo
                title={"Élelem"}
                actualValue={playerStats.provisions}
            />
        </div>

        {/* Inventory */}
        {inventory.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Backpack className="w-4 h-4" />
              Felszerelés ({inventory.length})
            </h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {inventory.map((item, index) => {
                if (typeof item === 'string') {
                  return (
                    <div
                      key={index}
                      className="p-2 rounded-md bg-muted/50 text-sm"
                    >
                      {item}
                    </div>
                  );
                }
                return (
                  <div
                    key={index}
                    className="p-2 rounded-md bg-muted/50 text-sm"
                  >
                    {item.quantity} x {item.name}
                    {item.type === 'weapon' && item.modifiers?.damage !== undefined && (
                      <span className="text-muted-foreground"> (S: {item.modifiers.damage})</span>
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

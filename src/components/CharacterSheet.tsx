import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Heart, Shield, Zap, Coins, Apple, Scroll, Package, Sparkles } from "lucide-react";

interface InventoryItem {
  name: string;
  quantity: number;
  type: 'weapon' | 'tool' | 'food';
  modifiers?: {
    damage?: number;
    reusable?: boolean;
    maxSkill?: number;
    maxHealth?: number;
    maxLuck?: number;
    currentSkill?: number;
    currentHealth?: number;
    currentLuck?: number;
  };
}

interface CharacterSheetProps {
  playerStats: {
    health: number;
    maxHealth: number;
    skill: number;
    luck: number;
    maxLuck: number;
    gold: number;
    provisions: number;
    honor: number;
  };
  inventory: (string | InventoryItem)[];
  selectedMartialArt?: {
    name: string;
    description?: string;
    skillBonus?: number;
    luckBonus?: number;
    healthBonus?: number;
    items?: InventoryItem[];
  } | string | null;
}

const CharacterSheet = ({ playerStats, inventory, selectedMartialArt }: CharacterSheetProps) => {
  const healthPercent = (playerStats.health / playerStats.maxHealth) * 100;
  const luckPercent = (playerStats.luck / playerStats.maxLuck) * 100;

  const martialArtName = typeof selectedMartialArt === 'string' 
    ? selectedMartialArt 
    : selectedMartialArt?.name;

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

        {/* Martial Art */}
        {martialArtName && (
          <div className="border-b pb-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h4 className="font-semibold text-sm">Különleges képesség</h4>
            </div>
            <Badge variant="secondary" className="text-sm mb-2">
              {martialArtName}
            </Badge>
            {martialArtDetails?.description && (
              <p className="text-xs text-muted-foreground mt-2">
                {martialArtDetails.description}
              </p>
            )}
            {martialArtDetails && (martialArtDetails.skillBonus || martialArtDetails.luckBonus || martialArtDetails.healthBonus) && (
              <div className="flex flex-wrap gap-1 mt-2">
                {martialArtDetails.skillBonus && martialArtDetails.skillBonus > 0 && (
                  <Badge variant="outline" className="text-xs">
                    Ügyesség +{martialArtDetails.skillBonus}
                  </Badge>
                )}
                {martialArtDetails.luckBonus && martialArtDetails.luckBonus > 0 && (
                  <Badge variant="outline" className="text-xs">
                    Szerencse +{martialArtDetails.luckBonus}
                  </Badge>
                )}
                {martialArtDetails.healthBonus && martialArtDetails.healthBonus > 0 && (
                  <Badge variant="outline" className="text-xs">
                    Életerő +{martialArtDetails.healthBonus}
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="space-y-4">
          {/* Health */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-destructive" />
                <span className="font-semibold text-sm">Életerő</span>
              </div>
              <span className="text-sm font-bold">{playerStats.health} / {playerStats.maxHealth}</span>
            </div>
            <Progress value={healthPercent} className="h-2" />
          </div>

          {/* Skill */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-accent" />
                <span className="font-semibold text-sm">Ügyesség</span>
              </div>
              <span className="text-sm font-bold">{playerStats.skill}</span>
            </div>
            <Progress value={100} className="h-2" />
          </div>

          {/* Luck */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                <span className="font-semibold text-sm">Szerencse</span>
              </div>
              <span className="text-sm font-bold">{playerStats.luck} / {playerStats.maxLuck}</span>
            </div>
            <Progress value={luckPercent} className="h-2" />
          </div>

          {/* Honor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Scroll className="w-4 h-4 text-muted-foreground" />
                <span className="font-semibold text-sm">Becsület</span>
              </div>
              <span className="text-sm font-bold">{playerStats.honor}</span>
            </div>
            <Progress value={100} className="h-2" />
          </div>
        </div>

        {/* Resources */}
        <div className="border-t pt-4 space-y-3">
          <h4 className="font-semibold text-sm mb-3">Erőforrások</h4>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-accent" />
              <span className="text-sm">Arany</span>
            </div>
            <span className="text-sm font-bold">{playerStats.gold}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Apple className="w-4 h-4 text-green-600" />
              <span className="text-sm">Élelem</span>
            </div>
            <span className="text-sm font-bold">{playerStats.provisions}</span>
          </div>
        </div>

        {/* Inventory */}
        {inventory.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Package className="w-4 h-4" />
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

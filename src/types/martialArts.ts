export interface MartialArt {
  id: string;
  name: string;
  description: string;
  bonus: {
    inventory?: string[];
    arrows?: {
      willow: number;
      piercing: number;
      armor: number;
      whistling: number;
    };
    firstStrikeDamage?: number;
    specialMoves?: boolean;
    doubleAttackOn9Plus?: boolean;
  };
}

export interface MartialArtSelectionProps {
  martialArts: MartialArt[];
  onSelect: (martialArt: MartialArt) => void;
}

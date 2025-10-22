export {}

declare global {

    interface Item {
        name: string;
        quantity: number;
        type: 'weapon' | 'tool' | 'food' | 'gold' | 'companion';
        weaponType?: 'long_sword' | 'short_sword' | 'arrow';
        damage?: number;
        reusable?: boolean;
        modifiers?: {
            maxSkill?: number;
            maxHealth?: number;
            maxLuck?: number;
            currentSkill?: number;
            currentHealth?: number;
            currentLuck?: number;
        };
    }

    // Alias for backwards compatibility
    type InventoryItem = Item;
    type MartialArtItem = Item;

    interface MartialArt {
        id?: string;
        name: string;
        description: string;
        skillBonus?: number;
        luckBonus?: number;
        healthBonus?: number;
        items?: Item[];
    }

    interface Enemy {
        id: number;
        name: string;
        health: number;
        maxHealth: number;
        escape_health: number;
        skill: number;
        isAlive: boolean;
    }

    interface CombatRoll {
        index: number;
        roll: number;
        strength: number
    }

    interface PlayerStats {
        health: number;
        maxHealth: number;
        skill: number;
        maxSkill: number;
        luck: number;
        maxLuck: number;
        gold: number;
        provisions: number;
        honor: number;
        maxHonor: number;
        inventory?: Item[];
    }
}

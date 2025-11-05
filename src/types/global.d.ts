import {ItemType} from "@/types/item-type.ts";
import {WeaponType} from "@/types/weapon-type.ts";

export {}

declare global {

    interface Item {
        name: string;
        quantity: number;
        type: ItemType;
        weaponType?: WeaponType;
        damage?: number;
        reusable?: boolean;
        modifiers?: {
            maxSkill?: number;
            maxHealth?: number;
            maxLuck?: number;
            maxHonor?: number;
            currentSkill?: number;
            currentHealth?: number;
            currentLuck?: number;
            currentHonor?: number;
        };
    }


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
        requires_luck_test_on_hit?: boolean;
        luck_failure_section?: number;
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
        honor: number;
        maxHonor: number;
        inventory?: Item[];
    }



    interface Section {
        id: string;
        section_number: number;
        text: string;
        section_type: 'default' | 'harc' | 'halál' | 'győzelem';
        reward_items: Item[];
        image_url?: string;
    }

    interface SectionEnemy {
        id: string;
        section_id: string;
        name: string;
        skill: number;
        health: number;
        pre_combat_damage: number;
        escape_health?: number;
        requires_luck_test_on_hit?: boolean;
        luck_failure_section?: number;
    }
}

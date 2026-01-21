import {ItemType} from "@/types/item-type.ts";
import {WeaponType} from "@/types/weapon-type.ts";

export {}

declare global {

    interface SavedInventoryItem {
        name: string;
        type: ItemType;
        quantity: number;
    }

    interface Item {
        name: string;
        quantity: number;
        type: ItemType;
        weaponType?: WeaponType;
        damage?: number;
        reusable?: boolean;
        healingValue?: number;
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
        index: number;
        name: string;
        health: number;
        maxHealth: number;
        escape_health: number;
        skill: number;
        isAlive: boolean;
        requires_luck_test_on_hit?: boolean;
        luck_failure_section?: number;
        required_martial_art_for_penalty?: string;
        martial_art_skill_penalty?: number;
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
        required_martial_art_for_penalty?: string;
        martial_art_skill_penalty?: number;
    }

    interface Choice {
        id: string;
        section_id: string;
        choice_id: string;
        text: string;
        next_section: number;
        next_section_on_failure?: number;
        test_type?: string;
        required_item: string;
        required_gold: number;
        required_martial_art?: string;
        input_required?: boolean;
        luck_required?: boolean;
        expected_input?: string;
        show_during_combat?: boolean;
        health_threshold?: number;
        target_enemy_name?: string;
        stat_requirement_type?: 'health' | 'skill' | 'luck' | 'honor';
        stat_requirement_operator?: '>' | '<' | '>=' | '<=' | '==';
        stat_requirement_value?: number;
        test_modifier?: number;
    }

}

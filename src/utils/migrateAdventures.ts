import { supabase } from "@/integrations/supabase/client";
import adventuresData from "@/data/specialSkills.json";

/**
 * Migrálja a JSON fájlból az adatokat az adatbázisba
 * FONTOS: Ez csak admin felhasználóként futtatható!
 */
export const migrateAdventuresFromJSON = async () => {
  try {
    console.log("Starting migration...");

    // Check if user is admin
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw new Error("Not authenticated");
    }

    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .single();

    if (!roles) {
      throw new Error("Not authorized - admin role required");
    }

    // Parse adventures from JSON
    const adventures = Object.entries(adventuresData).map(([key, value]: [string, any]) => ({
      title: value.title,
      description: value.description || null,
      starting_skill: value.startingStats.skill,
      starting_health: value.startingStats.health,
      starting_luck: value.startingStats.luck,
      starting_gold: value.startingStats.gold,
      starting_provisions: value.startingStats.provisions,
      starting_inventory: value.startingStats.inventory || [],
      martial_arts: value.startingStats.martialArts || [],
      published: true,
    }));

    console.log(`Migrating ${adventures.length} adventures...`);

    // Insert adventures
    const { data: insertedAdventures, error: adventureError } = await supabase
      .from("adventures")
      .insert(adventures)
      .select();

    if (adventureError) {
      console.error("Error inserting adventures:", adventureError);
      throw adventureError;
    }

    console.log(`Successfully migrated ${insertedAdventures?.length} adventures!`);

    // Now migrate sections, choices, and combat data
    for (let i = 0; i < insertedAdventures!.length; i++) {
      const adventureId = insertedAdventures![i].id;
      const [jsonKey, jsonData] = Object.entries(adventuresData)[i] as [string, any];
      
      console.log(`Migrating sections for adventure: ${jsonData.title}`);

      const sections = Object.entries(jsonData.sections || {}).map(([sectionNum, section]: [string, any]) => ({
        adventure_id: adventureId,
        section_number: parseInt(sectionNum),
        text: section.text,
      }));

      const { data: insertedSections, error: sectionError } = await supabase
        .from("sections")
        .insert(sections)
        .select();

      if (sectionError) {
        console.error(`Error inserting sections for adventure ${jsonData.title}:`, sectionError);
        continue;
      }

      console.log(`  - Inserted ${insertedSections?.length} sections`);

      // Migrate choices and combat info for each section
      for (const insertedSection of insertedSections!) {
        const sectionNum = insertedSection.section_number;
        const jsonSection = jsonData.sections[sectionNum];

        // Migrate choices
        if (jsonSection.choices && jsonSection.choices.length > 0) {
          const choices = jsonSection.choices.map((choice: any) => ({
            section_id: insertedSection.id,
            choice_id: choice.id,
            text: choice.text,
            consequence: choice.consequence || null,
            next_section: choice.nextSection,
            required_item: choice.requiredItem || null,
            required_gold: choice.requiredGold || null,
            test_type: choice.test?.type || null,
            test_difficulty: choice.test?.difficulty || null,
          }));

          const { error: choiceError } = await supabase
            .from("choices")
            .insert(choices);

          if (choiceError) {
            console.error(`Error inserting choices for section ${sectionNum}:`, choiceError);
          }
        }

        // Migrate combat data
        if (jsonSection.multipleCombat || jsonSection.combat) {
          const combatData = jsonSection.multipleCombat || {
            enemies: [jsonSection.combat.enemy],
            onVictory: jsonSection.combat.onVictory,
            onDefeat: jsonSection.combat.onDefeat,
          };

          // Insert combat info
          const { error: combatInfoError } = await supabase
            .from("combat_info")
            .insert({
              section_id: insertedSection.id,
              on_victory: combatData.onVictory,
              on_defeat: combatData.onDefeat,
            });

          if (combatInfoError) {
            console.error(`Error inserting combat info for section ${sectionNum}:`, combatInfoError);
            continue;
          }

          // Insert enemies
          if (combatData.enemies && combatData.enemies.length > 0) {
            const enemies = combatData.enemies.map((enemy: any) => ({
              section_id: insertedSection.id,
              name: enemy.name,
              health: enemy.health,
              skill: enemy.skill,
              reward_gold: enemy.rewards?.gold || 0,
              reward_items: enemy.rewards?.items || [],
            }));

            const { error: enemyError } = await supabase
              .from("enemies")
              .insert(enemies);

            if (enemyError) {
              console.error(`Error inserting enemies for section ${sectionNum}:`, enemyError);
            }
          }
        }
      }
    }

    console.log("Migration completed successfully!");
    return { success: true, count: adventures.length };
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
};
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CharacterCreation from "@/components/CharacterCreation";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const CharacterCreationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [adventure, setAdventure] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdventure();
  }, [id]);

  const loadAdventure = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("adventures")
        .select(`
          *,
          special_skills (
            *,
            reward_items:reward_items!special_skill_id (*)
          )
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      
      // Convert special_skills to martial_arts format for compatibility
      const adventureWithMartialArts = {
        ...data,
        martial_arts: (data.special_skills || []).map((skill: any) => ({
          id: skill.id,
          name: skill.name,
          description: skill.description,
          skillBonus: skill.skill_bonus,
          luckBonus: skill.luck_bonus,
          healthBonus: skill.health_bonus,
          items: (skill.reward_items || []).map((item: any) => ({
            name: item.name,
            quantity: item.quantity,
            type: item.type,
            weaponType: item.weapon_type,
            damage: item.damage,
            reusable: item.reusable,
            modifiers: item.modifiers,
          })),
        })),
      };
      
      setAdventure(adventureWithMartialArts);
    } catch (error) {
      console.error("Error loading adventure:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült betölteni a kalandot.",
        variant: "destructive",
      });
      navigate("/kalandok");
    } finally {
      setLoading(false);
    }
  };

  const handleCharacterComplete = async (
    stats: { health: number; maxHealth: number; skill: number; luck: number; maxLuck: number },
    selectedMartialArt?: MartialArt,
    inventory?: Item[]
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Hiba",
          description: "Be kell jelentkezned a játékhoz!",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      const { error } = await supabase
        .from("game_saves")
        .insert({
          user_id: user.id,
          adventure_id: id,
          save_name: `Mentés - ${new Date().toLocaleString('hu-HU')}`,
          health: stats.health,
          max_health: stats.maxHealth,
          skill: stats.skill,
          max_skill: stats.skill,
          luck: stats.luck,
          max_luck: stats.maxLuck,
          honor: adventure?.starting_honor || 10,
          max_honor: adventure?.starting_honor || 10,
          inventory: (inventory || []).map(item => ({
            name: item.name,
            type: item.type,
            quantity: item.quantity
          })) as any,
          selected_martial_art: selectedMartialArt?.name || null,
          current_section: 1,
        });

      if (error) throw error;

      toast({
        title: "Siker!",
        description: "Karakter sikeresen elmentve!",
      });

      navigate(`/jatek/${id}`);
    } catch (error) {
      console.error("Error saving character:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült elmenteni a karaktert.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Betöltés...</p>
      </div>
    );
  }

  return (
    <CharacterCreation 
      martialArts={adventure?.martial_arts || []}
      startingInventory={adventure?.starting_inventory || []}
      startingSkills={{
          skill: adventure?.starting_skill,
          health: adventure?.starting_health,
          luck: adventure?.starting_luck
      }}
      onComplete={handleCharacterComplete}
    />
  );
};

export default CharacterCreationPage;

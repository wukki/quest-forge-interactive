import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CharacterCreation from "@/components/CharacterCreation";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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

interface MartialArt {
    id?: string;
    name: string;
    description: string;
    skillBonus?: number;
    luckBonus?: number;
    healthBonus?: number;
    items?: InventoryItem[];
}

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
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setAdventure(data);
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
    inventory?: InventoryItem[]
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
          skill: stats.skill,
          luck: stats.luck,
          honor: adventure?.starting_honor || 10,
          gold: adventure?.starting_gold || 10,
          provisions: adventure?.starting_provisions || 10,
          inventory: inventory || [],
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
      onComplete={handleCharacterComplete}
    />
  );
};

export default CharacterCreationPage;

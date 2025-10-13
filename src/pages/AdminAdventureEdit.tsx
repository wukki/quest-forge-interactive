import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import Navbar from "@/components/Navbar";

const AdminAdventureEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = id === "uj";

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [adventure, setAdventure] = useState({
    title: "",
    description: "",
    cover_image: "",
    categories: [] as string[],
    starting_skill: 9,
    starting_health: 20,
    starting_luck: 10,
    starting_gold: 10,
    starting_provisions: 10,
    starting_inventory: [] as string[],
    martial_arts: [] as any[],
    published: false,
  });

  useEffect(() => {
    checkAuth();
    if (!isNew && id) {
      loadAdventure();
    }
  }, [id]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Kérlek jelentkezz be!");
      navigate("/auth");
      return;
    }

    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roles) {
      toast.error("Nincs jogosultságod!");
      navigate("/");
    }
  };

  const loadAdventure = async () => {
    if (!id) return;

    const { data, error } = await supabase
      .from("adventures")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      toast.error("Hiba a kaland betöltésekor");
      console.error(error);
      navigate("/admin");
    } else {
      setAdventure({
        ...data,
        starting_inventory: Array.isArray(data.starting_inventory) ? data.starting_inventory as string[] : [],
        martial_arts: Array.isArray(data.martial_arts) ? data.martial_arts as any[] : [],
        categories: Array.isArray(data.categories) ? data.categories as string[] : [],
      });
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!adventure.title.trim()) {
      toast.error("Add meg a kaland címét!");
      return;
    }

    setSaving(true);

    try {
      if (isNew) {
        const { error } = await supabase
          .from("adventures")
          .insert([adventure]);

        if (error) throw error;
        toast.success("Kaland sikeresen létrehozva!");
      } else {
        const { error } = await supabase
          .from("adventures")
          .update(adventure)
          .eq("id", id);

        if (error) throw error;
        toast.success("Kaland sikeresen frissítve!");
      }

      navigate("/admin");
    } catch (error) {
      console.error("Error saving adventure:", error);
      toast.error("Hiba történt a mentés során");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Navbar />

      <main className="flex-1 py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h1 className="text-4xl font-bold">
                {isNew ? "Új kaland" : "Kaland szerkesztése"}
              </h1>
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Mentés
            </Button>
          </div>

          <Card className="p-6">
            <div className="space-y-6">
              <div>
                <Label htmlFor="title">Cím *</Label>
                <Input
                  id="title"
                  value={adventure.title}
                  onChange={(e) => setAdventure({ ...adventure, title: e.target.value })}
                  placeholder="Kaland címe"
                />
              </div>

              <div>
                <Label htmlFor="description">Leírás</Label>
                <Textarea
                  id="description"
                  value={adventure.description || ""}
                  onChange={(e) => setAdventure({ ...adventure, description: e.target.value })}
                  placeholder="Kaland leírása"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="cover_image">Borítókép URL</Label>
                <Input
                  id="cover_image"
                  value={adventure.cover_image || ""}
                  onChange={(e) => setAdventure({ ...adventure, cover_image: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div>
                <Label htmlFor="categories">Kategóriák (vesszővel elválasztva)</Label>
                <Input
                  id="categories"
                  value={adventure.categories.join(", ")}
                  onChange={(e) => setAdventure({ 
                    ...adventure, 
                    categories: e.target.value.split(",").map(c => c.trim()).filter(c => c.length > 0)
                  })}
                  placeholder="pl. Fantasy, Kaland, Horror"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="skill">Ügyesség</Label>
                  <Input
                    id="skill"
                    type="number"
                    value={adventure.starting_skill}
                    onChange={(e) => setAdventure({ ...adventure, starting_skill: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="health">Életerő</Label>
                  <Input
                    id="health"
                    type="number"
                    value={adventure.starting_health}
                    onChange={(e) => setAdventure({ ...adventure, starting_health: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="luck">Szerencse</Label>
                  <Input
                    id="luck"
                    type="number"
                    value={adventure.starting_luck}
                    onChange={(e) => setAdventure({ ...adventure, starting_luck: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="gold">Arany</Label>
                  <Input
                    id="gold"
                    type="number"
                    value={adventure.starting_gold}
                    onChange={(e) => setAdventure({ ...adventure, starting_gold: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="provisions">Élelmiszer</Label>
                  <Input
                    id="provisions"
                    type="number"
                    value={adventure.starting_provisions}
                    onChange={(e) => setAdventure({ ...adventure, starting_provisions: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="published">Publikált</Label>
                <Switch
                  id="published"
                  checked={adventure.published}
                  onCheckedChange={(checked) => setAdventure({ ...adventure, published: checked })}
                />
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  A fejezetek, választások és harcok szerkesztése hamarosan elérhető lesz!
                </p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminAdventureEdit;
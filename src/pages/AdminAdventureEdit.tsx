import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Save, Upload, X, Plus, Trash2 } from "lucide-react";
import Navbar from "@/components/Navbar";

const AdminAdventureEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = id === "uj";

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState({
    totalSections: 0,
    totalEnemies: 0,
    totalChoices: 0,
  });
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
    starting_inventory: [] as InventoryItem[],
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
        starting_inventory: Array.isArray(data.starting_inventory) ? data.starting_inventory as unknown as InventoryItem[] : [],
        martial_arts: Array.isArray(data.martial_arts) ? data.martial_arts as any[] : [],
        categories: Array.isArray(data.categories) ? data.categories as string[] : [],
      });
      await loadStats();
    }
    setLoading(false);
  };

  const loadStats = async () => {
    if (!id || isNew) return;

    try {
      // Count sections
      const { count: sectionsCount } = await supabase
        .from("sections")
        .select("*", { count: "exact", head: true })
        .eq("adventure_id", id);

      // Count enemies
      const { count: enemiesCount } = await supabase
        .from("enemies")
        .select("*", { count: "exact", head: true })
        .in("section_id", 
          (await supabase
            .from("sections")
            .select("id")
            .eq("adventure_id", id))
            .data?.map(s => s.id) || []
        );

      // Count choices
      const { count: choicesCount } = await supabase
        .from("choices")
        .select("*", { count: "exact", head: true })
        .in("section_id", 
          (await supabase
            .from("sections")
            .select("id")
            .eq("adventure_id", id))
            .data?.map(s => s.id) || []
        );

      setStats({
        totalSections: sectionsCount || 0,
        totalEnemies: enemiesCount || 0,
        totalChoices: choicesCount || 0,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Csak képfájlokat tölthetsz fel!");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A fájl mérete maximum 5MB lehet!");
      return;
    }

    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('adventure-covers')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('adventure-covers')
        .getPublicUrl(filePath);

      setAdventure({ ...adventure, cover_image: publicUrl });
      toast.success("Borítókép feltöltve!");
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Hiba a fájl feltöltésekor");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveCover = async () => {
    if (!adventure.cover_image) return;

    try {
      // Extract file path from URL
      const url = new URL(adventure.cover_image);
      const pathParts = url.pathname.split('/');
      const fileName = pathParts[pathParts.length - 1];

      await supabase.storage
        .from('adventure-covers')
        .remove([fileName]);

      setAdventure({ ...adventure, cover_image: "" });
      toast.success("Borítókép törölve!");
    } catch (error) {
      console.error("Error removing cover:", error);
      toast.error("Hiba a borítókép törlésekor");
    }
  };

  const handleSave = async () => {
    if (!adventure.title.trim()) {
      toast.error("Add meg a kaland címét!");
      return;
    }

    setSaving(true);

    try {
      const adventureData = {
        ...adventure,
        starting_inventory: adventure.starting_inventory as any,
        martial_arts: adventure.martial_arts as any,
        categories: adventure.categories as any,
      };

      if (isNew) {
        const { error } = await supabase
          .from("adventures")
          .insert([adventureData]);

        if (error) throw error;
        toast.success("Kaland sikeresen létrehozva!");
      } else {
        const { error } = await supabase
          .from("adventures")
          .update(adventureData)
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

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="description">Leírás</Label>
                  <Textarea className="min-h-96"
                    id="description"
                    value={adventure.description || ""}
                    onChange={(e) => setAdventure({ ...adventure, description: e.target.value })}
                    placeholder="Kaland leírása"
                    rows={8}
                  />
                </div>

                <div>
                  <Label htmlFor="cover_image">Borítókép</Label>
                  <div className="space-y-4">
                    {adventure.cover_image ? (
                      <div className="relative inline-block">
                        <img 
                          src={adventure.cover_image} 
                          alt="Borítókép előnézet" 
                          className="w-full rounded-lg border max-h-96"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={handleRemoveCover}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4">
                        <Input
                          id="cover_image"
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          disabled={uploading}
                        />
                        {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                      </div>
                    )}
                  </div>
                 </div>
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

              <div className="pt-4 border-t">
                <Tabs defaultValue="character" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="character">Karakter adatai</TabsTrigger>
                    <TabsTrigger value="inventory">Alap felszerelés</TabsTrigger>
                    <TabsTrigger value="resources">Erőforrások</TabsTrigger>
                    <TabsTrigger value="abilities">Különleges képességek</TabsTrigger>
                  </TabsList>

                  <TabsContent value="character" className="mt-6">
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
                    </div>
                  </TabsContent>

                  <TabsContent value="inventory" className="mt-6">
                    <div className="space-y-4">
                      {adventure.starting_inventory.map((item, index) => (
                        <Card key={index} className="p-4">
                          <div className="space-y-3">
                            <div className="flex gap-2">
                              <div className="flex-1">
                                <Label>Név</Label>
                                <Input
                                  value={item.name}
                                  onChange={(e) => {
                                    const newInventory = [...adventure.starting_inventory];
                                    newInventory[index] = { ...newInventory[index], name: e.target.value };
                                    setAdventure({ ...adventure, starting_inventory: newInventory });
                                  }}
                                  placeholder="Tárgy neve"
                                />
                              </div>
                              <Button
                                variant="destructive"
                                size="icon"
                                className="mt-6"
                                onClick={() => {
                                  const newInventory = adventure.starting_inventory.filter((_, i) => i !== index);
                                  setAdventure({ ...adventure, starting_inventory: newInventory });
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label>Mennyiség</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  value={item.quantity || 1}
                                  onChange={(e) => {
                                    const newInventory = [...adventure.starting_inventory];
                                    newInventory[index] = { ...newInventory[index], quantity: parseInt(e.target.value) || 1 };
                                    setAdventure({ ...adventure, starting_inventory: newInventory });
                                  }}
                                />
                              </div>
                              <div>
                                <Label>Típus</Label>
                                <select
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                  value={item.type}
                                  onChange={(e) => {
                                    const newInventory = [...adventure.starting_inventory];
                                    newInventory[index] = { 
                                      ...newInventory[index], 
                                      type: e.target.value as 'weapon' | 'tool' | 'food',
                                      modifiers: {}
                                    };
                                    setAdventure({ ...adventure, starting_inventory: newInventory });
                                  }}
                                >
                                  <option value="weapon">Fegyver</option>
                                  <option value="tool">Eszköz</option>
                                  <option value="food">Élelem</option>
                                </select>
                              </div>
                            </div>
                            
                            {item.type === 'weapon' && (
                              <div className="space-y-2 p-3 bg-muted rounded-md">
                                <h4 className="font-semibold text-sm">Fegyver módosítók</h4>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <Label>Sebzés</Label>
                                    <Input
                                      type="number"
                                      value={item.modifiers?.damage || 0}
                                      onChange={(e) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, damage: parseInt(e.target.value) || 0 }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                  </div>
                                  <div className="flex items-center gap-2 mt-6">
                                    <Switch
                                      checked={item.modifiers?.reusable || false}
                                      onCheckedChange={(checked) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, reusable: checked }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                    <Label>Többször használható</Label>
                                  </div>
                                </div>
                              </div>
                            )}

                            {item.type === 'tool' && (
                              <div className="space-y-2 p-3 bg-muted rounded-md">
                                <h4 className="font-semibold text-sm">Eszköz módosítók (Max értékek)</h4>
                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <Label>Max Ügyesség</Label>
                                    <Input
                                      type="number"
                                      value={item.modifiers?.maxSkill || 0}
                                      onChange={(e) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, maxSkill: parseInt(e.target.value) || 0 }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <Label>Max Életerő</Label>
                                    <Input
                                      type="number"
                                      value={item.modifiers?.maxHealth || 0}
                                      onChange={(e) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, maxHealth: parseInt(e.target.value) || 0 }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <Label>Max Szerencse</Label>
                                    <Input
                                      type="number"
                                      value={item.modifiers?.maxLuck || 0}
                                      onChange={(e) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, maxLuck: parseInt(e.target.value) || 0 }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            {item.type === 'food' && (
                              <div className="space-y-2 p-3 bg-muted rounded-md">
                                <h4 className="font-semibold text-sm">Élelem módosítók (Aktuális értékek)</h4>
                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <Label>Ügyesség</Label>
                                    <Input
                                      type="number"
                                      value={item.modifiers?.currentSkill || 0}
                                      onChange={(e) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, currentSkill: parseInt(e.target.value) || 0 }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <Label>Életerő</Label>
                                    <Input
                                      type="number"
                                      value={item.modifiers?.currentHealth || 0}
                                      onChange={(e) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, currentHealth: parseInt(e.target.value) || 0 }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <Label>Szerencse</Label>
                                    <Input
                                      type="number"
                                      value={item.modifiers?.currentLuck || 0}
                                      onChange={(e) => {
                                        const newInventory = [...adventure.starting_inventory];
                                        newInventory[index] = { 
                                          ...newInventory[index], 
                                          modifiers: { ...newInventory[index].modifiers, currentLuck: parseInt(e.target.value) || 0 }
                                        };
                                        setAdventure({ ...adventure, starting_inventory: newInventory });
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </Card>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAdventure({ 
                          ...adventure, 
                          starting_inventory: [
                            ...adventure.starting_inventory, 
                            { name: "", quantity: 1, type: 'weapon', modifiers: {} }
                          ] 
                        })}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Tárgy hozzáadása
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="resources" className="mt-6">
                    <div className="grid grid-cols-2 gap-4 max-w-md">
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
                  </TabsContent>

                  <TabsContent value="abilities" className="mt-6">
                    <div className="space-y-4">
                      {adventure.martial_arts.map((ability, index) => (
                        <Card key={index} className="p-4">
                          <div className="space-y-3">
                            <div className="flex gap-2">
                              <div className="flex-1">
                                <Label>Név</Label>
                                <Input
                                  value={ability.name || ""}
                                  onChange={(e) => {
                                    const newAbilities = [...adventure.martial_arts];
                                    newAbilities[index] = { ...newAbilities[index], name: e.target.value };
                                    setAdventure({ ...adventure, martial_arts: newAbilities });
                                  }}
                                  placeholder="Képesség neve"
                                />
                              </div>
                              <Button
                                variant="destructive"
                                size="icon"
                                className="mt-6"
                                onClick={() => {
                                  const newAbilities = adventure.martial_arts.filter((_, i) => i !== index);
                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <div>
                              <Label>Leírás</Label>
                              <Textarea
                                value={ability.description || ""}
                                onChange={(e) => {
                                  const newAbilities = [...adventure.martial_arts];
                                  newAbilities[index] = { ...newAbilities[index], description: e.target.value };
                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                }}
                                placeholder="Képesség leírása"
                                rows={2}
                              />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <Label>Skill bónusz</Label>
                                <Input
                                  type="number"
                                  value={ability.skillBonus || 0}
                                  onChange={(e) => {
                                    const newAbilities = [...adventure.martial_arts];
                                    newAbilities[index] = { ...newAbilities[index], skillBonus: parseInt(e.target.value) || 0 };
                                    setAdventure({ ...adventure, martial_arts: newAbilities });
                                  }}
                                />
                              </div>
                              <div>
                                <Label>Luck bónusz</Label>
                                <Input
                                  type="number"
                                  value={ability.luckBonus || 0}
                                  onChange={(e) => {
                                    const newAbilities = [...adventure.martial_arts];
                                    newAbilities[index] = { ...newAbilities[index], luckBonus: parseInt(e.target.value) || 0 };
                                    setAdventure({ ...adventure, martial_arts: newAbilities });
                                  }}
                                />
                              </div>
                              <div>
                                <Label>Health bónusz</Label>
                                <Input
                                  type="number"
                                  value={ability.healthBonus || 0}
                                  onChange={(e) => {
                                    const newAbilities = [...adventure.martial_arts];
                                    newAbilities[index] = { ...newAbilities[index], healthBonus: parseInt(e.target.value) || 0 };
                                    setAdventure({ ...adventure, martial_arts: newAbilities });
                                  }}
                                />
                              </div>
                            </div>
                            <div>
                              <Label>Adott tárgyak</Label>
                              <div className="space-y-3">
                                {(ability.items || []).map((item: InventoryItem, itemIndex: number) => (
                                  <Card key={itemIndex} className="p-3 bg-muted/50">
                                    <div className="space-y-3">
                                      <div className="flex gap-2">
                                        <div className="flex-1">
                                          <Label>Név</Label>
                                          <Input
                                            value={item.name}
                                            onChange={(e) => {
                                              const newAbilities = [...adventure.martial_arts];
                                              const newItems = [...(newAbilities[index].items || [])];
                                              newItems[itemIndex] = { ...newItems[itemIndex], name: e.target.value };
                                              newAbilities[index] = { ...newAbilities[index], items: newItems };
                                              setAdventure({ ...adventure, martial_arts: newAbilities });
                                            }}
                                            placeholder="Tárgy neve"
                                          />
                                        </div>
                                        <Button
                                          variant="destructive"
                                          size="icon"
                                          className="mt-6"
                                          onClick={() => {
                                            const newAbilities = [...adventure.martial_arts];
                                            const newItems = (newAbilities[index].items || []).filter((_: any, i: number) => i !== itemIndex);
                                            newAbilities[index] = { ...newAbilities[index], items: newItems };
                                            setAdventure({ ...adventure, martial_arts: newAbilities });
                                          }}
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      </div>
                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <Label>Mennyiség</Label>
                                          <Input
                                            type="number"
                                            min="1"
                                            value={item.quantity || 1}
                                            onChange={(e) => {
                                              const newAbilities = [...adventure.martial_arts];
                                              const newItems = [...(newAbilities[index].items || [])];
                                              newItems[itemIndex] = { ...newItems[itemIndex], quantity: parseInt(e.target.value) || 1 };
                                              newAbilities[index] = { ...newAbilities[index], items: newItems };
                                              setAdventure({ ...adventure, martial_arts: newAbilities });
                                            }}
                                          />
                                        </div>
                                        <div>
                                          <Label>Típus</Label>
                                          <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            value={item.type}
                                            onChange={(e) => {
                                              const newAbilities = [...adventure.martial_arts];
                                              const newItems = [...(newAbilities[index].items || [])];
                                              newItems[itemIndex] = { 
                                                ...newItems[itemIndex], 
                                                type: e.target.value as 'weapon' | 'tool' | 'food',
                                                modifiers: {}
                                              };
                                              newAbilities[index] = { ...newAbilities[index], items: newItems };
                                              setAdventure({ ...adventure, martial_arts: newAbilities });
                                            }}
                                          >
                                            <option value="weapon">Fegyver</option>
                                            <option value="tool">Eszköz</option>
                                            <option value="food">Élelem</option>
                                          </select>
                                        </div>
                                      </div>
                                      
                                      {item.type === 'weapon' && (
                                        <div className="space-y-2 p-2 bg-background rounded-md">
                                          <h5 className="font-semibold text-xs">Fegyver módosítók</h5>
                                          <div className="grid grid-cols-2 gap-2">
                                            <div>
                                              <Label className="text-xs">Sebzés</Label>
                                              <Input
                                                type="number"
                                                value={item.modifiers?.damage || 0}
                                                onChange={(e) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, damage: parseInt(e.target.value) || 0 }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                            </div>
                                            <div className="flex items-center gap-2 mt-5">
                                              <Switch
                                                checked={item.modifiers?.reusable || false}
                                                onCheckedChange={(checked) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, reusable: checked }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                              <Label className="text-xs">Többször használható</Label>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {item.type === 'tool' && (
                                        <div className="space-y-2 p-2 bg-background rounded-md">
                                          <h5 className="font-semibold text-xs">Eszköz módosítók (Max értékek)</h5>
                                          <div className="grid grid-cols-3 gap-2">
                                            <div>
                                              <Label className="text-xs">Max Ügyesség</Label>
                                              <Input
                                                type="number"
                                                value={item.modifiers?.maxSkill || 0}
                                                onChange={(e) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, maxSkill: parseInt(e.target.value) || 0 }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                            </div>
                                            <div>
                                              <Label className="text-xs">Max Életerő</Label>
                                              <Input
                                                type="number"
                                                value={item.modifiers?.maxHealth || 0}
                                                onChange={(e) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, maxHealth: parseInt(e.target.value) || 0 }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                            </div>
                                            <div>
                                              <Label className="text-xs">Max Szerencse</Label>
                                              <Input
                                                type="number"
                                                value={item.modifiers?.maxLuck || 0}
                                                onChange={(e) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, maxLuck: parseInt(e.target.value) || 0 }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {item.type === 'food' && (
                                        <div className="space-y-2 p-2 bg-background rounded-md">
                                          <h5 className="font-semibold text-xs">Élelem módosítók (Aktuális értékek)</h5>
                                          <div className="grid grid-cols-3 gap-2">
                                            <div>
                                              <Label className="text-xs">Ügyesség</Label>
                                              <Input
                                                type="number"
                                                value={item.modifiers?.currentSkill || 0}
                                                onChange={(e) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, currentSkill: parseInt(e.target.value) || 0 }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                            </div>
                                            <div>
                                              <Label className="text-xs">Életerő</Label>
                                              <Input
                                                type="number"
                                                value={item.modifiers?.currentHealth || 0}
                                                onChange={(e) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, currentHealth: parseInt(e.target.value) || 0 }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                            </div>
                                            <div>
                                              <Label className="text-xs">Szerencse</Label>
                                              <Input
                                                type="number"
                                                value={item.modifiers?.currentLuck || 0}
                                                onChange={(e) => {
                                                  const newAbilities = [...adventure.martial_arts];
                                                  const newItems = [...(newAbilities[index].items || [])];
                                                  newItems[itemIndex] = { 
                                                    ...newItems[itemIndex], 
                                                    modifiers: { ...newItems[itemIndex].modifiers, currentLuck: parseInt(e.target.value) || 0 }
                                                  };
                                                  newAbilities[index] = { ...newAbilities[index], items: newItems };
                                                  setAdventure({ ...adventure, martial_arts: newAbilities });
                                                }}
                                              />
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </Card>
                                ))}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const newAbilities = [...adventure.martial_arts];
                                    newAbilities[index] = { 
                                      ...newAbilities[index], 
                                      items: [...(newAbilities[index].items || []), { name: "", quantity: 1, type: 'weapon', modifiers: {} }] 
                                    };
                                    setAdventure({ ...adventure, martial_arts: newAbilities });
                                  }}
                                >
                                  <Plus className="w-4 h-4 mr-2" />
                                  Tárgy hozzáadása
                                </Button>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAdventure({ 
                          ...adventure, 
                          martial_arts: [...adventure.martial_arts, { name: "", description: "", skillBonus: 0, luckBonus: 0, healthBonus: 0, items: [] }] 
                        })}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Képesség hozzáadása
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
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
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Fejezetek és választások</h3>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/admin/kaland/${id}/fejezetek`)}
                    disabled={isNew}
                  >
                    Fejezetek szerkesztése
                  </Button>
                </div>
                {isNew && (
                  <p className="text-sm text-muted-foreground">
                    Mentsd el a kalandot, hogy szerkeszthesd a fejezeteket!
                  </p>
                )}
              </div>
            </div>
          </Card>

          {!isNew && (
            <Card className="p-6 mt-6">
              <h3 className="text-xl font-semibold mb-4">Statisztika</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-3xl font-bold text-primary">{stats.totalSections}</div>
                  <div className="text-sm text-muted-foreground mt-1">Fejezet</div>
                </div>
                <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-3xl font-bold text-primary">{stats.totalEnemies}</div>
                  <div className="text-sm text-muted-foreground mt-1">Ellenség</div>
                </div>
                <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-3xl font-bold text-primary">{stats.totalChoices}</div>
                  <div className="text-sm text-muted-foreground mt-1">Választás</div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminAdventureEdit;
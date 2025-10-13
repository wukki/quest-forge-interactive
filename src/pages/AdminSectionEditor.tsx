import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Plus, Save, Trash2, Edit, Pencil } from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Section {
  id: string;
  section_number: number;
  text: string;
  reward_gold: number;
  reward_items: string[];
}

interface Enemy {
  id: string;
  section_id: string;
  name: string;
  skill: number;
  health: number;
}

const AdminSectionEditor = () => {
  const navigate = useNavigate();
  const { adventureId } = useParams();
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState<Section[]>([]);
  const [adventureTitle, setAdventureTitle] = useState("");
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sectionEnemies, setSectionEnemies] = useState<Enemy[]>([]);
  const [editingEnemy, setEditingEnemy] = useState<Enemy | null>(null);
  const [isEnemyDialogOpen, setIsEnemyDialogOpen] = useState(false);

  useEffect(() => {
    checkAuth();
    loadAdventure();
    loadSections();
  }, [adventureId]);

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
    const { data, error } = await supabase
      .from("adventures")
      .select("title")
      .eq("id", adventureId)
      .single();

    if (error) {
      toast.error("Hiba a kaland betöltésekor");
      navigate("/admin");
    } else {
      setAdventureTitle(data.title);
    }
  };

  const loadSections = async () => {
    const { data, error } = await supabase
      .from("sections")
      .select("*")
      .eq("adventure_id", adventureId)
      .order("section_number");

    if (error) {
      toast.error("Hiba a fejezetek betöltésekor");
      console.error(error);
    } else {
      setSections((data || []).map(s => ({
        id: s.id,
        section_number: s.section_number,
        text: s.text,
        reward_gold: s.reward_gold || 0,
        reward_items: Array.isArray(s.reward_items) ? (s.reward_items as string[]) : []
      })));
    }
    setLoading(false);
  };

  const handleNewSection = () => {
    const nextNumber = sections.length > 0 
      ? Math.max(...sections.map(s => s.section_number)) + 1 
      : 1;
    
    setEditingSection({
      id: "new",
      section_number: nextNumber,
      text: "",
      reward_gold: 0,
      reward_items: [],
    });
    setSectionEnemies([]);
    setIsDialogOpen(true);
  };

  const handleEditSection = async (section: Section) => {
    setEditingSection(section);
    if (section.id !== "new") {
      await loadSectionEnemies(section.id);
    } else {
      setSectionEnemies([]);
    }
    setIsDialogOpen(true);
  };

  const loadSectionEnemies = async (sectionId: string) => {
    try {
      const { data, error } = await supabase
        .from("enemies")
        .select("*")
        .eq("section_id", sectionId);

      if (error) throw error;
      setSectionEnemies(data || []);
    } catch (error) {
      console.error("Error loading enemies:", error);
      toast.error("Az ellenségek betöltése sikertelen");
    }
  };

  const handleSaveSection = async () => {
    if (!editingSection) return;

    if (!editingSection.text.trim()) {
      toast.error("Add meg a fejezet szövegét!");
      return;
    }

    setSaving(true);

    try {
      let savedSectionId = editingSection.id;

      // 1. Mentjük a fejezetet
      if (editingSection.id === "new") {
        const { data, error } = await supabase
          .from("sections")
          .insert([{
            adventure_id: adventureId,
            section_number: editingSection.section_number,
            text: editingSection.text,
            reward_gold: editingSection.reward_gold,
            reward_items: editingSection.reward_items,
          }])
          .select()
          .single();

        if (error) throw error;
        savedSectionId = data.id;
        toast.success("Fejezet létrehozva!");
      } else {
        const { error } = await supabase
          .from("sections")
          .update({
            section_number: editingSection.section_number,
            text: editingSection.text,
            reward_gold: editingSection.reward_gold,
            reward_items: editingSection.reward_items,
          })
          .eq("id", editingSection.id);

        if (error) throw error;
        toast.success("Fejezet frissítve!");
      }

      // 2. Mentjük az ellenségeket
      if (savedSectionId !== "new") {
        // Betöltjük az eredeti ellenségeket
        const { data: originalEnemies } = await supabase
          .from("enemies")
          .select("id")
          .eq("section_id", savedSectionId);

        const originalIds = (originalEnemies || []).map(e => e.id);
        const currentIds = sectionEnemies.filter(e => !e.id.startsWith("new_")).map(e => e.id);

        // Töröljük az eltávolított ellenségeket
        const toDelete = originalIds.filter(id => !currentIds.includes(id));
        if (toDelete.length > 0) {
          await supabase.from("enemies").delete().in("id", toDelete);
        }

        // Beszúrjuk az új ellenségeket
        const toInsert = sectionEnemies.filter(e => e.id.startsWith("new_"));
        if (toInsert.length > 0) {
          await supabase.from("enemies").insert(
            toInsert.map(e => ({
              section_id: savedSectionId,
              name: e.name,
              skill: e.skill,
              health: e.health,
            }))
          );
        }

        // Frissítjük a módosított ellenségeket
        const toUpdate = sectionEnemies.filter(e => !e.id.startsWith("new_"));
        for (const enemy of toUpdate) {
          await supabase
            .from("enemies")
            .update({
              name: enemy.name,
              skill: enemy.skill,
              health: enemy.health,
            })
            .eq("id", enemy.id);
        }
      }

      setIsDialogOpen(false);
      setEditingSection(null);
      setSectionEnemies([]);
      loadSections();
    } catch (error) {
      console.error("Error saving section:", error);
      toast.error("Hiba a mentés során");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSection = async (id: string) => {
    if (!confirm("Biztosan törölni szeretnéd ezt a fejezetet?")) return;

    try {
      const { error } = await supabase
        .from("sections")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Fejezet törölve!");
      loadSections();
    } catch (error) {
      console.error("Error deleting section:", error);
      toast.error("Hiba a törlés során");
    }
  };

  const handleAddEnemyToSection = () => {
    setEditingEnemy({
      id: `new_${Date.now()}`,
      section_id: editingSection?.id || "",
      name: "",
      skill: 6,
      health: 10,
    });
    setIsEnemyDialogOpen(true);
  };

  const handleEditEnemyInSection = (enemy: Enemy) => {
    setEditingEnemy(enemy);
    setIsEnemyDialogOpen(true);
  };

  const handleSaveEnemyToSection = () => {
    if (!editingEnemy) return;

    if (!editingEnemy.name.trim()) {
      toast.error("Add meg az ellenség nevét!");
      return;
    }

    if (editingEnemy.id.startsWith("new_")) {
      setSectionEnemies([...sectionEnemies, editingEnemy]);
    } else {
      setSectionEnemies(sectionEnemies.map(e =>
        e.id === editingEnemy.id ? editingEnemy : e
      ));
    }

    setIsEnemyDialogOpen(false);
    setEditingEnemy(null);
  };

  const handleDeleteEnemyFromSection = (enemyId: string) => {
    setSectionEnemies(sectionEnemies.filter(e => e.id !== enemyId));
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
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => navigate(`/admin/kaland/${adventureId}`)}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-4xl font-bold">Fejezetek</h1>
                <p className="text-muted-foreground">{adventureTitle}</p>
              </div>
            </div>
            <Button onClick={handleNewSection}>
              <Plus className="w-4 h-4 mr-2" />
              Új fejezet
            </Button>
          </div>

          <div className="grid gap-4">
            {sections.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">Még nincsenek fejezetek. Hozd létre az elsőt!</p>
              </Card>
            ) : (
              sections.map((section) => (
                <Card key={section.id} className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-bold text-lg">#{section.section_number}</span>
                      </div>
                      <p className="text-muted-foreground line-clamp-3">{section.text}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditSection(section)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteSection(section.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Fejezet szerkesztő Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingSection?.id === "new" ? "Új fejezet" : "Fejezet szerkesztése"}
            </DialogTitle>
          </DialogHeader>
          
          {editingSection && (
            <Tabs defaultValue="section" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="section">Fejezet adatai</TabsTrigger>
                <TabsTrigger value="enemies">Ellenségek</TabsTrigger>
              </TabsList>
              
              <TabsContent value="section" className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="section_number">Fejezet száma</Label>
                  <Input
                    id="section_number"
                    type="number"
                    value={editingSection.section_number}
                    onChange={(e) => setEditingSection({
                      ...editingSection,
                      section_number: parseInt(e.target.value) || 1
                    })}
                  />
                </div>

                <div>
                  <Label htmlFor="text">Szöveg</Label>
                  <Textarea
                    id="text"
                    value={editingSection.text}
                    onChange={(e) => setEditingSection({
                      ...editingSection,
                      text: e.target.value
                    })}
                    placeholder="Fejezet szövege..."
                    rows={10}
                  />
                </div>

                <div>
                  <Label htmlFor="reward_gold">Jutalom arany</Label>
                  <Input
                    id="reward_gold"
                    type="number"
                    value={editingSection.reward_gold}
                    onChange={(e) => setEditingSection({
                      ...editingSection,
                      reward_gold: parseInt(e.target.value) || 0
                    })}
                  />
                </div>

                <div>
                  <Label htmlFor="reward_items">Jutalom tárgyak (vesszővel elválasztva)</Label>
                  <Input
                    id="reward_items"
                    value={editingSection.reward_items.join(", ")}
                    onChange={(e) => setEditingSection({
                      ...editingSection,
                      reward_items: e.target.value
                        .split(",")
                        .map(item => item.trim())
                        .filter(item => item !== "")
                    })}
                    placeholder="Kard, Pajzs, Bájital"
                  />
                </div>
              </TabsContent>

              <TabsContent value="enemies" className="space-y-4 mt-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Ellenségek listája</h3>
                  <Button onClick={handleAddEnemyToSection}>
                    <Plus className="h-4 w-4 mr-2" />
                    Új ellenség
                  </Button>
                </div>
                
                {sectionEnemies.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Még nincsenek ellenségek hozzáadva
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sectionEnemies.map((enemy) => (
                      <Card key={enemy.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <h4 className="font-semibold">{enemy.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                Ügyesség: {enemy.skill} | Életerő: {enemy.health}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditEnemyInSection(enemy)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteEnemyFromSection(enemy.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Mégse
            </Button>
            <Button onClick={handleSaveSection} disabled={saving}>
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Mentés
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ellenség szerkesztő Dialog */}
      <Dialog open={isEnemyDialogOpen} onOpenChange={setIsEnemyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingEnemy?.id.startsWith("new_") ? "Új ellenség" : "Ellenség szerkesztése"}
            </DialogTitle>
          </DialogHeader>

          {editingEnemy && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="enemy_name">Név</Label>
                <Input
                  id="enemy_name"
                  value={editingEnemy.name}
                  onChange={(e) => setEditingEnemy({
                    ...editingEnemy,
                    name: e.target.value
                  })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="skill">Ügyesség</Label>
                  <Input
                    id="skill"
                    type="number"
                    value={editingEnemy.skill}
                    onChange={(e) => setEditingEnemy({
                      ...editingEnemy,
                      skill: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="health">Életerő</Label>
                  <Input
                    id="health"
                    type="number"
                    value={editingEnemy.health}
                    onChange={(e) => setEditingEnemy({
                      ...editingEnemy,
                      health: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEnemyDialogOpen(false)}>
                  Mégse
                </Button>
                <Button onClick={handleSaveEnemyToSection}>
                  <Save className="w-4 h-4 mr-2" />
                  Mentés
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSectionEditor;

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
  pre_combat_damage: number;
}

interface Choice {
  id: string;
  section_id: string;
  choice_id: string;
  text: string;
  next_section: number;
  next_section_on_failure?: number;
  consequence_health: number;
  consequence_skill: number;
  consequence_luck: number;
  consequence_honor: number;
  test_type: string;
  test_difficulty: number;
  required_item: string;
  required_gold: number;
  input_required?: boolean;
  expected_input?: string;
  show_during_combat?: boolean;
  health_threshold?: number;
  target_enemy_name?: string;
}

interface Reward {
  id: string;
  type: 'gold' | 'item';
  value: string;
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
  const [sectionChoices, setSectionChoices] = useState<Choice[]>([]);
  const [editingChoice, setEditingChoice] = useState<Choice | null>(null);
  const [isChoiceDialogOpen, setIsChoiceDialogOpen] = useState(false);
  const [sectionRewards, setSectionRewards] = useState<Reward[]>([]);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [isRewardDialogOpen, setIsRewardDialogOpen] = useState(false);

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
      await loadSectionChoices(section.id);
      loadSectionRewards(section);
    } else {
      setSectionEnemies([]);
      setSectionChoices([]);
      setSectionRewards([]);
    }
    setIsDialogOpen(true);
  };

  const loadSectionRewards = (section: Section) => {
    const rewards: Reward[] = [];
    
    if (section.reward_gold > 0) {
      rewards.push({
        id: `gold_${section.id}`,
        type: 'gold',
        value: section.reward_gold.toString()
      });
    }
    
    section.reward_items.forEach((item, index) => {
      rewards.push({
        id: `item_${section.id}_${index}`,
        type: 'item',
        value: item
      });
    });
    
    setSectionRewards(rewards);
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

  const loadSectionChoices = async (sectionId: string) => {
    try {
      const { data, error } = await supabase
        .from("choices")
        .select("*")
        .eq("section_id", sectionId);

      if (error) throw error;
      setSectionChoices((data || []).map(c => ({
        id: c.id,
        section_id: c.section_id,
        choice_id: c.choice_id,
        text: c.text,
        next_section: c.next_section,
        next_section_on_failure: c.next_section_on_failure,
        consequence_health: c.consequence_health || 0,
        consequence_skill: c.consequence_skill || 0,
        consequence_luck: c.consequence_luck || 0,
        consequence_honor: c.consequence_honor || 0,
        test_type: c.test_type || "",
        test_difficulty: c.test_difficulty || 0,
        required_item: c.required_item || "",
        required_gold: c.required_gold || 0,
        input_required: c.input_required || false,
        expected_input: c.expected_input || "",
      })));
    } catch (error) {
      console.error("Error loading choices:", error);
      toast.error("A választások betöltése sikertelen");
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

      // Összegyűjtjük a jutalmakat
      const goldReward = sectionRewards.find(r => r.type === 'gold');
      const itemRewards = sectionRewards.filter(r => r.type === 'item').map(r => r.value);

      // 1. Mentjük a fejezetet
      if (editingSection.id === "new") {
        const { data, error } = await supabase
          .from("sections")
          .insert([{
            adventure_id: adventureId,
            section_number: editingSection.section_number,
            text: editingSection.text,
            reward_gold: goldReward ? parseInt(goldReward.value) : 0,
            reward_items: itemRewards,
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
            reward_gold: goldReward ? parseInt(goldReward.value) : 0,
            reward_items: itemRewards,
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

      // 3. Mentjük a választásokat
      if (savedSectionId !== "new") {
        const { data: originalChoices } = await supabase
          .from("choices")
          .select("id")
          .eq("section_id", savedSectionId);

        const originalChoiceIds = (originalChoices || []).map(c => c.id);
        const currentChoiceIds = sectionChoices.filter(c => !c.id.startsWith("new_")).map(c => c.id);

        const toDeleteChoices = originalChoiceIds.filter(id => !currentChoiceIds.includes(id));
        if (toDeleteChoices.length > 0) {
          await supabase.from("choices").delete().in("id", toDeleteChoices);
        }

        const toInsertChoices = sectionChoices.filter(c => c.id.startsWith("new_"));
        if (toInsertChoices.length > 0) {
          await supabase.from("choices").insert(
            toInsertChoices.map(c => ({
              section_id: savedSectionId,
              choice_id: c.choice_id,
              text: c.text,
              next_section: c.next_section,
              next_section_on_failure: c.next_section_on_failure || null,
              consequence_health: c.consequence_health || 0,
              consequence_skill: c.consequence_skill || 0,
              consequence_luck: c.consequence_luck || 0,
              consequence_honor: c.consequence_honor || 0,
              test_type: c.test_type || null,
              test_difficulty: c.test_difficulty || null,
              required_item: c.required_item || null,
              required_gold: c.required_gold || null,
              input_required: c.input_required || false,
              expected_input: c.expected_input || null,
            }))
          );
        }

        const toUpdateChoices = sectionChoices.filter(c => !c.id.startsWith("new_"));
        for (const choice of toUpdateChoices) {
          await supabase
            .from("choices")
            .update({
              choice_id: choice.choice_id,
              text: choice.text,
              next_section: choice.next_section,
              next_section_on_failure: choice.next_section_on_failure || null,
              consequence_health: choice.consequence_health || 0,
              consequence_skill: choice.consequence_skill || 0,
              consequence_luck: choice.consequence_luck || 0,
              consequence_honor: choice.consequence_honor || 0,
              test_type: choice.test_type || null,
              test_difficulty: choice.test_difficulty || null,
              required_item: choice.required_item || null,
              required_gold: choice.required_gold || null,
              input_required: choice.input_required || false,
              expected_input: choice.expected_input || null,
            })
            .eq("id", choice.id);
        }
      }

      setIsDialogOpen(false);
      setEditingSection(null);
      setSectionEnemies([]);
      setSectionChoices([]);
      setSectionRewards([]);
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
      id: `new_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      section_id: editingSection?.id || "",
      name: "",
      skill: 6,
      health: 10,
      pre_combat_damage: 0,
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

    const existingIndex = sectionEnemies.findIndex(e => e.id === editingEnemy.id);
    if (existingIndex >= 0) {
      // Frissítés
      setSectionEnemies(sectionEnemies.map(e =>
        e.id === editingEnemy.id ? editingEnemy : e
      ));
    } else {
      // Hozzáadás
      setSectionEnemies([...sectionEnemies, editingEnemy]);
    }

    setIsEnemyDialogOpen(false);
    setEditingEnemy(null);
  };

  const handleDeleteEnemyFromSection = (enemyId: string) => {
    setSectionEnemies(sectionEnemies.filter(e => e.id !== enemyId));
  };

  const handleAddChoiceToSection = () => {
    const uniqueId = `new_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setEditingChoice({
      id: uniqueId,
      section_id: editingSection?.id || "",
      choice_id: `choice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: "",
      next_section: 1,
      next_section_on_failure: undefined,
      consequence_health: 0,
      consequence_skill: 0,
      consequence_luck: 0,
      consequence_honor: 0,
      test_type: "",
      test_difficulty: 0,
      required_item: "",
      required_gold: 0,
      input_required: false,
      expected_input: "",
    });
    setIsChoiceDialogOpen(true);
  };

  const handleEditChoiceInSection = (choice: Choice) => {
    setEditingChoice(choice);
    setIsChoiceDialogOpen(true);
  };

  const handleSaveChoiceToSection = () => {
    if (!editingChoice) return;

    if (!editingChoice.text.trim()) {
      toast.error("Add meg a választás szövegét!");
      return;
    }

    const existingIndex = sectionChoices.findIndex(c => c.id === editingChoice.id);
    if (existingIndex >= 0) {
      // Frissítés
      setSectionChoices(sectionChoices.map(c =>
        c.id === editingChoice.id ? editingChoice : c
      ));
    } else {
      // Hozzáadás
      setSectionChoices([...sectionChoices, editingChoice]);
    }

    setIsChoiceDialogOpen(false);
    setEditingChoice(null);
  };

  const handleDeleteChoiceFromSection = (choiceId: string) => {
    setSectionChoices(sectionChoices.filter(c => c.id !== choiceId));
  };

  const handleAddRewardToSection = () => {
    setEditingReward({
      id: `new_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'item',
      value: '',
    });
    setIsRewardDialogOpen(true);
  };

  const handleEditRewardInSection = (reward: Reward) => {
    setEditingReward(reward);
    setIsRewardDialogOpen(true);
  };

  const handleSaveRewardToSection = () => {
    if (!editingReward) return;

    if (!editingReward.value.trim()) {
      toast.error("Add meg a jutalom értékét!");
      return;
    }

    // Ha arany típusú jutalom és már van arany, akkor frissítjük
    if (editingReward.type === 'gold') {
      const existingGold = sectionRewards.find(r => r.type === 'gold');
      if (existingGold && existingGold.id !== editingReward.id) {
        toast.error("Már van arany jutalom! Szerkeszd azt inkább.");
        return;
      }
    }

    const existingIndex = sectionRewards.findIndex(r => r.id === editingReward.id);
    if (existingIndex >= 0) {
      // Frissítés
      setSectionRewards(sectionRewards.map(r =>
        r.id === editingReward.id ? editingReward : r
      ));
    } else {
      // Hozzáadás
      setSectionRewards([...sectionRewards, editingReward]);
    }

    setIsRewardDialogOpen(false);
    setEditingReward(null);
  };

  const handleDeleteRewardFromSection = (rewardId: string) => {
    setSectionRewards(sectionRewards.filter(r => r.id !== rewardId));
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
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="section">Fejezet adatai</TabsTrigger>
                <TabsTrigger value="enemies">Ellenségek</TabsTrigger>
                <TabsTrigger value="choices">Választások</TabsTrigger>
                <TabsTrigger value="rewards">Jutalmak</TabsTrigger>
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

              <TabsContent value="choices" className="space-y-4 mt-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Választások listája</h3>
                  <Button onClick={handleAddChoiceToSection}>
                    <Plus className="h-4 w-4 mr-2" />
                    Új választás
                  </Button>
                </div>
                
                {sectionChoices.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Még nincsenek választások hozzáadva
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sectionChoices.map((choice) => (
                      <Card key={choice.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1 flex-1">
                              <h4 className="font-semibold">{choice.text}</h4>
                              <p className="text-sm text-muted-foreground">
                                Következő fejezet: #{choice.next_section}
                              </p>
                              {(choice.consequence_health !== 0 || choice.consequence_skill !== 0 || choice.consequence_luck !== 0 || choice.consequence_honor !== 0) && (
                                <p className="text-sm text-muted-foreground">
                                  Következmények: 
                                  {choice.consequence_health !== 0 && ` Élet: ${choice.consequence_health > 0 ? '+' : ''}${choice.consequence_health}`}
                                  {choice.consequence_skill !== 0 && ` Ügyesség: ${choice.consequence_skill > 0 ? '+' : ''}${choice.consequence_skill}`}
                                  {choice.consequence_luck !== 0 && ` Szerencse: ${choice.consequence_luck > 0 ? '+' : ''}${choice.consequence_luck}`}
                                  {choice.consequence_honor !== 0 && ` Becsület: ${choice.consequence_honor > 0 ? '+' : ''}${choice.consequence_honor}`}
                                </p>
                              )}
                              {choice.test_type && (
                                <p className="text-sm text-muted-foreground">
                                  Teszt: {choice.test_type} (nehézség: {choice.test_difficulty})
                                </p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditChoiceInSection(choice)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteChoiceFromSection(choice.id)}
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

              <TabsContent value="rewards" className="space-y-4 mt-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Jutalmak listája</h3>
                  <Button onClick={handleAddRewardToSection}>
                    <Plus className="h-4 w-4 mr-2" />
                    Új jutalom
                  </Button>
                </div>
                
                {sectionRewards.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Még nincsenek jutalmak hozzáadva
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sectionRewards.map((reward) => (
                      <Card key={reward.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <h4 className="font-semibold">
                                {reward.type === 'gold' ? '💰 Arany' : '🎁 Tárgy'}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                {reward.type === 'gold' ? `${reward.value} arany` : reward.value}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditRewardInSection(reward)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteRewardFromSection(reward.id)}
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

              <div>
                <Label htmlFor="pre_combat_damage">Harc előtti sebzés</Label>
                <Input
                  id="pre_combat_damage"
                  type="number"
                  value={editingEnemy.pre_combat_damage || 0}
                  onChange={(e) => setEditingEnemy({
                    ...editingEnemy,
                    pre_combat_damage: parseInt(e.target.value) || 0
                  })}
                />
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

      {/* Választás szerkesztő Dialog */}
      <Dialog open={isChoiceDialogOpen} onOpenChange={setIsChoiceDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingChoice?.id.startsWith("new_") ? "Új választás" : "Választás szerkesztése"}
            </DialogTitle>
          </DialogHeader>

          {editingChoice && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="choice_text">Választás szövege</Label>
                <Textarea
                  id="choice_text"
                  value={editingChoice.text}
                  onChange={(e) => setEditingChoice({
                    ...editingChoice,
                    text: e.target.value
                  })}
                  placeholder="pl. Bemész a barlangba"
                  rows={3}
                />
              </div>

              {!editingChoice.input_required && !editingChoice.test_type && (
                <div>
                  <Label htmlFor="next_section">Következő fejezet száma</Label>
                  <Input
                    id="next_section"
                    type="number"
                    value={editingChoice.next_section}
                    onChange={(e) => setEditingChoice({
                      ...editingChoice,
                      next_section: parseInt(e.target.value) || 1
                    })}
                  />
                </div>
              )}

              {(editingChoice.input_required || editingChoice.test_type) && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="next_section_success">
                      Következő fejezet ({editingChoice.input_required ? 'helyes válasz' : 'sikeres próba'})
                    </Label>
                    <Input
                      id="next_section_success"
                      type="number"
                      value={editingChoice.next_section}
                      onChange={(e) => setEditingChoice({
                        ...editingChoice,
                        next_section: parseInt(e.target.value) || 1
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="next_section_failure">
                      Következő fejezet ({editingChoice.input_required ? 'rossz válasz' : 'sikertelen próba'})
                    </Label>
                    <Input
                      id="next_section_failure"
                      type="number"
                      value={editingChoice.next_section_on_failure || 1}
                      onChange={(e) => setEditingChoice({
                        ...editingChoice,
                        next_section_on_failure: parseInt(e.target.value) || 1
                      })}
                    />
                  </div>
                </div>
              )}

              <div>
                <Label>Következmények (opcionális)</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="consequence_health">Életerő</Label>
                    <Input
                      id="consequence_health"
                      type="number"
                      value={editingChoice.consequence_health}
                      onChange={(e) => setEditingChoice({
                        ...editingChoice,
                        consequence_health: parseInt(e.target.value) || 0
                      })}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="consequence_skill">Ügyesség</Label>
                    <Input
                      id="consequence_skill"
                      type="number"
                      value={editingChoice.consequence_skill}
                      onChange={(e) => setEditingChoice({
                        ...editingChoice,
                        consequence_skill: parseInt(e.target.value) || 0
                      })}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="consequence_luck">Szerencse</Label>
                    <Input
                      id="consequence_luck"
                      type="number"
                      value={editingChoice.consequence_luck}
                      onChange={(e) => setEditingChoice({
                        ...editingChoice,
                        consequence_luck: parseInt(e.target.value) || 0
                      })}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="consequence_honor">Becsület</Label>
                    <Input
                      id="consequence_honor"
                      type="number"
                      value={editingChoice.consequence_honor}
                      onChange={(e) => setEditingChoice({
                        ...editingChoice,
                        consequence_honor: parseInt(e.target.value) || 0
                      })}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="test_type">Teszt típusa (opcionális)</Label>
                  <select
                    id="test_type"
                    value={editingChoice.test_type}
                    onChange={(e) => setEditingChoice({
                      ...editingChoice,
                      test_type: e.target.value
                    })}
                    className="w-full p-2 border rounded-md bg-background"
                  >
                    <option value="">Nincs teszt</option>
                    <option value="Ügyesség">Ügyesség</option>
                    <option value="Szerencse">Szerencse</option>
                    <option value="Kitartás">Kitartás</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="test_difficulty">Teszt nehézsége</Label>
                  <Input
                    id="test_difficulty"
                    type="number"
                    value={editingChoice.test_difficulty}
                    onChange={(e) => setEditingChoice({
                      ...editingChoice,
                      test_difficulty: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="required_item">Szükséges tárgy (opcionális)</Label>
                  <Input
                    id="required_item"
                    value={editingChoice.required_item}
                    onChange={(e) => setEditingChoice({
                      ...editingChoice,
                      required_item: e.target.value
                    })}
                    placeholder="pl. Kulcs"
                  />
                </div>
                <div>
                  <Label htmlFor="required_gold">Szükséges arany</Label>
                  <Input
                    id="required_gold"
                    type="number"
                    value={editingChoice.required_gold}
                    onChange={(e) => setEditingChoice({
                      ...editingChoice,
                      required_gold: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
              </div>

              <div className="space-y-4 border-t pt-4 mt-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="input-required"
                    checked={editingChoice.input_required || false}
                    onChange={(e) =>
                      setEditingChoice({
                        ...editingChoice,
                        input_required: e.target.checked,
                        expected_input: e.target.checked ? editingChoice.expected_input : undefined,
                      })
                    }
                    className="rounded border-input"
                  />
                  <Label htmlFor="input-required">Input alapú választás (játékos írja be a választ)</Label>
                </div>

                {editingChoice.input_required && (
                  <div>
                    <Label htmlFor="expected_input">Várt válasz(ok)</Label>
                    <Input
                      id="expected_input"
                      value={editingChoice.expected_input || ""}
                      onChange={(e) =>
                        setEditingChoice({
                          ...editingChoice,
                          expected_input: e.target.value,
                        })
                      }
                      placeholder="pl: kard vagy kard,tőr,dárda (vesszővel elválasztva több opció)"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Több helyes választ vesszővel válassz el. A kis/nagybetű nem számít.
                    </p>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="show-during-combat"
                    checked={editingChoice.show_during_combat || false}
                    onChange={(e) =>
                      setEditingChoice({
                        ...editingChoice,
                        show_during_combat: e.target.checked,
                        health_threshold: e.target.checked ? editingChoice.health_threshold : undefined,
                        target_enemy_name: e.target.checked ? editingChoice.target_enemy_name : undefined,
                      })
                    }
                    className="rounded border-input"
                  />
                  <Label htmlFor="show-during-combat">Harc közbeni választás</Label>
                </div>

                {editingChoice.show_during_combat && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="health_threshold">Életerő küszöb</Label>
                      <Input
                        id="health_threshold"
                        type="number"
                        value={editingChoice.health_threshold || 0}
                        onChange={(e) =>
                          setEditingChoice({
                            ...editingChoice,
                            health_threshold: parseInt(e.target.value) || 0,
                          })
                        }
                        placeholder="pl: 4"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Ha az ellenség élete erre vagy ez alá csökken, megjelenik a választás
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="target_enemy_name">Célpont ellenség neve</Label>
                      <Input
                        id="target_enemy_name"
                        value={editingChoice.target_enemy_name || ""}
                        onChange={(e) =>
                          setEditingChoice({
                            ...editingChoice,
                            target_enemy_name: e.target.value,
                          })
                        }
                        placeholder="pl: Óriás"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Melyik ellenségre vonatkozik (pontos név)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsChoiceDialogOpen(false)}>
                  Mégse
                </Button>
                <Button onClick={handleSaveChoiceToSection}>
                  <Save className="w-4 h-4 mr-2" />
                  Mentés
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Jutalom szerkesztő Dialog */}
      <Dialog open={isRewardDialogOpen} onOpenChange={setIsRewardDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingReward?.id.startsWith("new_") ? "Új jutalom" : "Jutalom szerkesztése"}
            </DialogTitle>
          </DialogHeader>

          {editingReward && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="reward_type">Jutalom típusa</Label>
                <select
                  id="reward_type"
                  value={editingReward.type}
                  onChange={(e) => setEditingReward({
                    ...editingReward,
                    type: e.target.value as 'gold' | 'item',
                    value: ''
                  })}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="gold">Arany</option>
                  <option value="item">Tárgy</option>
                </select>
              </div>

              <div>
                <Label htmlFor="reward_value">
                  {editingReward.type === 'gold' ? 'Arany mennyisége' : 'Tárgy neve'}
                </Label>
                <Input
                  id="reward_value"
                  type={editingReward.type === 'gold' ? 'number' : 'text'}
                  value={editingReward.value}
                  onChange={(e) => setEditingReward({
                    ...editingReward,
                    value: e.target.value
                  })}
                  placeholder={editingReward.type === 'gold' ? 'pl. 50' : 'pl. Mágikus kard'}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsRewardDialogOpen(false)}>
                  Mégse
                </Button>
                <Button onClick={handleSaveRewardToSection}>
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

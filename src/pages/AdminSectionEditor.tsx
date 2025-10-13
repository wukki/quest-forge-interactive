import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Plus, Save, Trash2, Edit } from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Section {
  id: string;
  section_number: number;
  text: string;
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
      setSections(data || []);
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
    });
    setIsDialogOpen(true);
  };

  const handleEditSection = (section: Section) => {
    setEditingSection(section);
    setIsDialogOpen(true);
  };

  const handleSaveSection = async () => {
    if (!editingSection) return;

    if (!editingSection.text.trim()) {
      toast.error("Add meg a fejezet szövegét!");
      return;
    }

    setSaving(true);

    try {
      if (editingSection.id === "new") {
        const { error } = await supabase
          .from("sections")
          .insert([{
            adventure_id: adventureId,
            section_number: editingSection.section_number,
            text: editingSection.text,
          }]);

        if (error) throw error;
        toast.success("Fejezet létrehozva!");
      } else {
        const { error } = await supabase
          .from("sections")
          .update({
            section_number: editingSection.section_number,
            text: editingSection.text,
          })
          .eq("id", editingSection.id);

        if (error) throw error;
        toast.success("Fejezet frissítve!");
      }

      setIsDialogOpen(false);
      setEditingSection(null);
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingSection?.id === "new" ? "Új fejezet" : "Fejezet szerkesztése"}
            </DialogTitle>
          </DialogHeader>

          {editingSection && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="section_number">Fejezet száma</Label>
                <Input
                  id="section_number"
                  type="number"
                  value={editingSection.section_number}
                  onChange={(e) => setEditingSection({
                    ...editingSection,
                    section_number: parseInt(e.target.value)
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

              <div className="flex justify-end gap-2">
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
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSectionEditor;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Heart, Zap, Shield, Coins, Apple, Scroll, Play, Trash2, User, BookOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface GameSave {
  id: string;
  adventure_id: string;
  current_section: number;
  health: number;
  skill: number;
  luck: number;
  honor: number;
  gold: number;
  provisions: number;
  inventory: any;
  selected_martial_art: string | null;
  created_at: string;
  updated_at: string;
  adventure?: {
    id: string;
    title: string;
    description: string;
    cover_image: string;
  };
}

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [saves, setSaves] = useState<GameSave[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSave, setSelectedSave] = useState<string | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Bejelentkezés szükséges",
          description: "A profil megtekintéséhez be kell jelentkezned!",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      setUser(user);
      await loadSaves(user.id);
    } catch (error) {
      console.error("Error checking user:", error);
      navigate("/auth");
    }
  };

  const loadSaves = async (userId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("game_saves")
        .select(`
          *,
          adventure:adventures (
            id,
            title,
            description,
            cover_image
          )
        `)
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      setSaves(data || []);
    } catch (error) {
      console.error("Error loading saves:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült betölteni a mentéseket.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = (adventureId: string) => {
    navigate(`/jatek/${adventureId}`);
  };

  const handleDelete = async () => {
    if (!selectedSave) return;

    try {
      const { error } = await supabase
        .from("game_saves")
        .delete()
        .eq("id", selectedSave);

      if (error) throw error;

      toast({
        title: "Siker!",
        description: "Mentés sikeresen törölve!",
      });

      setSaves(saves.filter(save => save.id !== selectedSave));
      setDeleteDialogOpen(false);
      setSelectedSave(null);
    } catch (error) {
      console.error("Error deleting save:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült törölni a mentést.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Betöltés...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 px-4">
        <div className="container mx-auto max-w-6xl space-y-8">
          {/* User Info */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Profilom</h1>
                  <p className="text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Kijelentkezés
              </Button>
            </div>
          </Card>

          {/* Saves Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <BookOpen className="w-6 h-6" />
                Mentéseim
              </h2>
              <Badge variant="secondary">{saves.length} kaland</Badge>
            </div>

            {saves.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="space-y-4">
                  <BookOpen className="w-16 h-16 text-muted-foreground mx-auto" />
                  <div>
                    <h3 className="text-xl font-bold mb-2">Még nincsenek mentéseid</h3>
                    <p className="text-muted-foreground mb-4">
                      Kezdj el egy kalandot, és a mentésed itt fog megjelenni!
                    </p>
                    <Button onClick={() => navigate("/kalandok")}>
                      Kalandok böngészése
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {saves.map((save) => (
                  <Card key={save.id} className="overflow-hidden">
                    {/* Cover Image */}
                    {save.adventure?.cover_image && (
                      <div
                        className="h-32 bg-cover bg-center"
                        style={{ backgroundImage: `url(${save.adventure.cover_image})` }}
                      >
                        <div className="h-full bg-gradient-to-t from-background to-transparent" />
                      </div>
                    )}

                    <div className="p-6 space-y-4">
                      {/* Adventure Title */}
                      <div>
                        <h3 className="text-xl font-bold mb-1">
                          {save.adventure?.title || "Ismeretlen kaland"}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Fejezet: {save.current_section}
                        </p>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-destructive" />
                          <span className="font-semibold">Életerő:</span>
                          <span>{save.health}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-accent" />
                          <span className="font-semibold">Ügyesség:</span>
                          <span>{save.skill}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-primary" />
                          <span className="font-semibold">Szerencse:</span>
                          <span>{save.luck}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Scroll className="w-4 h-4 text-muted-foreground" />
                          <span className="font-semibold">Becsület:</span>
                          <span>{save.honor}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Coins className="w-4 h-4 text-accent" />
                          <span className="font-semibold">Arany:</span>
                          <span>{save.gold}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Apple className="w-4 h-4 text-green-600" />
                          <span className="font-semibold">Élelem:</span>
                          <span>{save.provisions}</span>
                        </div>
                      </div>

                      {/* Martial Art */}
                      {save.selected_martial_art && (
                        <Badge variant="outline" className="w-full justify-center">
                          {save.selected_martial_art}
                        </Badge>
                      )}

                      {/* Last Updated */}
                      <p className="text-xs text-muted-foreground">
                        Utoljára játszva: {new Date(save.updated_at).toLocaleDateString('hu-HU', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          className="flex-1"
                          onClick={() => handleContinue(save.adventure_id)}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Folytatás
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            setSelectedSave(save.id);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Biztosan törölni szeretnéd ezt a mentést?</AlertDialogTitle>
            <AlertDialogDescription>
              Ez a művelet nem visszavonható. A mentés véglegesen törlődik.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedSave(null)}>
              Mégse
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Törlés
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Profile;

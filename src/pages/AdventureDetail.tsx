import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, TrendingUp, Play, BookOpen, Heart, Shield, Zap, Coins, Apple, Scroll } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import fantasyImg from "@/assets/adventure-fantasy-1.jpg";

const AdventureDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isStarting, setIsStarting] = useState(false);
  const [adventure, setAdventure] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showContinueDialog, setShowContinueDialog] = useState(false);
  const [existingSaves, setExistingSaves] = useState<any[]>([]);

  useEffect(() => {
    checkAdminAndLoadAdventure();
  }, [id]);

  const checkAdminAndLoadAdventure = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      let adminStatus = false;

      if (user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .maybeSingle();

        adminStatus = !!roleData;
        setIsAdmin(adminStatus);
      }

      await loadAdventure(adminStatus);
    } catch (error) {
      console.error("Error checking admin status:", error);
      await loadAdventure(false);
    }
  };

  const loadAdventure = async (adminStatus: boolean) => {
    try {
      setLoading(true);
      let query = supabase.from("adventures").select("*").eq("id", id);

      // Ha nem admin, csak publikált kalandokat
      if (!adminStatus) {
        query = query.eq("published", true);
      }

      const { data, error } = await query.maybeSingle();

      if (error) throw error;

      setAdventure(data);
    } catch (error) {
      console.error("Error loading adventure:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült betölteni a kalandot.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Kaland betöltése...</p>
        </div>
      </div>
    );
  }

  if (!adventure) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Kaland nem található</h1>
          <Button onClick={() => navigate("/kalandok")}>Vissza a kalandokhoz</Button>
        </div>
      </div>
    );
  }

  const categories = Array.isArray(adventure.categories) ? adventure.categories : [];
  const primaryCategory = categories[0] || "fantasy";

  const handleStartAdventure = async () => {
    setIsStarting(true);
    
    // Ellenőrizzük, hogy be van-e jelentkezve a felhasználó
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      toast({
        title: "Bejelentkezés szükséges",
        description: "A kaland indításához be kell jelentkezned!",
        variant: "destructive",
      });
      setIsStarting(false);
      navigate("/auth");
      return;
    }

    // Ellenőrizzük, van-e már mentés
    const { data: saveData } = await supabase
      .from("game_saves")
      .select("*")
      .eq("user_id", user.id)
      .eq("adventure_id", id)
      .order('updated_at', { ascending: false });

    setIsStarting(false);

    if (saveData && saveData.length > 0) {
      // Ha van mentés, mutassuk a dialógust
      setExistingSaves(saveData);
      setShowContinueDialog(true);
    } else {
      // Ha nincs mentés, karaktergenerálásra
      navigate(`/kaland/${id}/karakter`);
    }
  };

  const handleContinue = (saveId: string) => {
    setShowContinueDialog(false);
    navigate(`/jatek/${id}?saveId=${saveId}`);
  };

  const handleNewGame = () => {
    setShowContinueDialog(false);
    navigate(`/kaland/${id}/karakter`);
  };

  const handleDeleteSave = async (saveId: string) => {
    try {
      const { error } = await supabase
        .from("game_saves")
        .delete()
        .eq("id", saveId);

      if (error) throw error;

      // Frissítjük a mentések listáját
      setExistingSaves(prev => prev.filter(save => save.id !== saveId));
      
      toast({
        title: "Siker",
        description: "Mentés törölve.",
      });

      // Ha ez volt az utolsó mentés, zárjuk be a dialogot
      if (existingSaves.length === 1) {
        setShowContinueDialog(false);
        navigate(`/kaland/${id}/karakter`);
      }
    } catch (error) {
      console.error("Error deleting save:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült törölni a mentést.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-96 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${adventure.cover_image || fantasyImg})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20" />
          </div>

          <div className="relative z-10 container mx-auto px-4 h-full flex items-end pb-8">
            <div className="space-y-4">
              <Button variant="outline" size="sm" onClick={() => navigate("/kalandok")} className="mb-4">
                <ArrowLeft className="w-4 h-4" />
                Vissza a kalandokhoz
              </Button>

              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="capitalize">
                    {primaryCategory}
                  </Badge>
                </div>

                <h1 className="text-4xl md:text-6xl font-bold text-foreground">{adventure.title}</h1>
              </div>
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Description */}
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">A kalandról</h2>
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <p className="mb-4 text-muted-foreground leading-relaxed">{adventure.description}</p>
                  </div>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Starting Stats */}
                <Card className="p-6">
                  <h3 className="font-bold mb-4">Kezdő statisztikák</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-destructive" />
                          <span className="text-sm font-semibold">Életerő</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.starting_health || 20}</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-accent" />
                          <span className="text-sm font-semibold">Ügyesség</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.starting_skill || 9}</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-primary" />
                          <span className="text-sm font-semibold">Szerencse</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.starting_luck || 10}</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Scroll className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-semibold">Becsület</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.starting_honor || 10}</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Coins className="w-4 h-4 text-accent" />
                          <span className="text-sm font-semibold">Arany</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.starting_gold || 10}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Apple className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-semibold">Élelem</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.starting_provisions || 10}</span>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Start Button */}
                <Button
                  variant="hero"
                  size="xl"
                  className="w-full"
                  onClick={handleStartAdventure}
                  disabled={isStarting}
                >
                  {isStarting ? (
                    "Kaland indítása..."
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Kezdd el a kalandot
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Continue or New Game Dialog */}
      <AlertDialog open={showContinueDialog} onOpenChange={setShowContinueDialog}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Mentett játékok</AlertDialogTitle>
            <AlertDialogDescription>
              Válassz egy mentett játékot a folytatáshoz, vagy kezdj új játékot.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="max-h-[400px] overflow-y-auto space-y-2 py-4">
            {existingSaves.map((save) => (
              <Card key={save.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold">{save.save_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Szekció: {save.current_section} | 
                      Élet: {save.health} | 
                      Ügyesség: {save.skill} | 
                      Szerencse: {save.luck}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Utolsó mentés: {new Date(save.updated_at).toLocaleString('hu-HU')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => handleContinue(save.id)}>
                      Folytatás
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleDeleteSave(save.id)}
                    >
                      Törlés
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Mégse</AlertDialogCancel>
            <Button onClick={handleNewGame}>
              Új játék
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdventureDetail;

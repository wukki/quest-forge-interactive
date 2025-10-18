import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Heart, Zap, Shield, Coins, Apple, Scroll, Play, Trash2, User, BookOpen, Upload, Camera } from "lucide-react";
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
  const [profile, setProfile] = useState<any>(null);
  const [saves, setSaves] = useState<GameSave[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSave, setSelectedSave] = useState<string | null>(null);
  const [nickname, setNickname] = useState("");
  const [nicknameError, setNicknameError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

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
      await loadProfile(user.id);
      await loadSaves(user.id);
    } catch (error) {
      console.error("Error checking user:", error);
      navigate("/auth");
    }
  };

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setProfile(data);
        setNickname(data.nickname || "");
      }
    } catch (error) {
      console.error("Error loading profile:", error);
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

  const handleContinue = (adventureId: string, saveId: string) => {
    navigate(`/jatek/${adventureId}?saveId=${saveId}`);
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

  const validateNickname = (value: string): boolean => {
    const regex = /^[a-zA-Z0-9_-]+$/;
    if (!value) {
      setNicknameError("");
      return true;
    }
    if (!regex.test(value)) {
      setNicknameError("Csak betűk, számok, - és _ karakterek használhatók");
      return false;
    }
    setNicknameError("");
    return true;
  };

  const handleNicknameChange = (value: string) => {
    setNickname(value);
    validateNickname(value);
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      
      if (!event.target.files || event.target.files.length === 0) {
        return;
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      // Delete old avatar if exists
      if (profile?.avatar_url) {
        const oldPath = profile.avatar_url.split('/').pop();
        await supabase.storage.from('avatars').remove([`${user.id}/${oldPath}`]);
      }

      // Upload new avatar
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({
          user_id: user.id,
          avatar_url: publicUrl,
          nickname: profile?.nickname
        }, {
          onConflict: 'user_id'
        });

      if (updateError) throw updateError;

      setProfile({ ...profile, avatar_url: publicUrl });
      
      toast({
        title: "Siker!",
        description: "Profilkép feltöltve!",
      });
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast({
        title: "Hiba",
        description: "Nem sikerült feltölteni a profilképet.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!validateNickname(nickname)) return;

    try {
      setSaving(true);

      // Check if nickname is already taken
      if (nickname && nickname !== profile?.nickname) {
        const { data: existing } = await supabase
          .from('profiles')
          .select('nickname')
          .eq('nickname', nickname)
          .maybeSingle();

        if (existing) {
          setNicknameError("Ez a becenév már foglalt");
          return;
        }
      }

      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: user.id,
          nickname: nickname || null,
          avatar_url: profile?.avatar_url
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;

      setProfile({ ...profile, nickname });
      
      toast({
        title: "Siker!",
        description: "Profil mentve!",
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Hiba",
        description: "Nem sikerült menteni a profilt.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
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
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-16 px-4">
        <div className="container mx-auto max-w-6xl space-y-8">
          {/* User Info & Profile Edit */}
          <Card className="p-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Profilom</h1>
                <Button variant="outline" onClick={handleLogout}>
                  Kijelentkezés
                </Button>
              </div>

              <div className="flex flex-col md:flex-row gap-6">
                {/* Avatar Section */}
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={profile?.avatar_url} alt="Profilkép" />
                    <AvatarFallback>
                      <User className="w-12 h-12" />
                    </AvatarFallback>
                  </Avatar>
                  <Label htmlFor="avatar-upload" className="cursor-pointer">
                    <div className="flex items-center gap-2 px-4 py-2 border rounded-md hover:bg-accent transition-colors">
                      <Camera className="w-4 h-4" />
                      <span className="text-sm">
                        {uploading ? "Feltöltés..." : "Profilkép feltöltése"}
                      </span>
                    </div>
                    <Input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                      disabled={uploading}
                    />
                  </Label>
                </div>

                {/* Profile Info Section */}
                <div className="flex-1 space-y-4">
                  <div>
                    <Label className="text-muted-foreground">Email</Label>
                    <p className="font-medium">{user?.email}</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nickname">Becenév</Label>
                    <Input
                      id="nickname"
                      type="text"
                      placeholder="Válassz egy becenevet"
                      value={nickname}
                      onChange={(e) => handleNicknameChange(e.target.value)}
                      className={nicknameError ? "border-destructive" : ""}
                    />
                    {nicknameError && (
                      <p className="text-sm text-destructive">{nicknameError}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Csak betűk, számok, - és _ karakterek használhatók
                    </p>
                  </div>

                  <Button
                    onClick={handleSaveProfile}
                    disabled={saving || !!nicknameError}
                  >
                    {saving ? "Mentés..." : "Profil mentése"}
                  </Button>
                </div>
              </div>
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
                          onClick={() => handleContinue(save.adventure_id, save.id)}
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

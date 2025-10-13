import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, LogOut, Plus, Edit, Trash } from "lucide-react";
import Navbar from "@/components/Navbar";

const Admin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adventures, setAdventures] = useState<any[]>([]);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error("Kérlek jelentkezz be!");
        navigate("/auth");
        return;
      }

      // Check if user has admin role
      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error("Error checking admin status:", error);
        toast.error("Hiba történt az admin jogosultság ellenőrzésekor");
        navigate("/");
        return;
      }

      if (!roles) {
        toast.error("Nincs jogosultságod az admin oldalhoz!");
        navigate("/");
        return;
      }

      setIsAdmin(true);
      loadAdventures();
    } catch (error) {
      console.error("Error:", error);
      toast.error("Hiba történt");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const loadAdventures = async () => {
    const { data, error } = await supabase
      .from("adventures")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Hiba a kalandok betöltésekor");
      console.error(error);
    } else {
      setAdventures(data || []);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Sikeres kijelentkezés!");
    navigate("/auth");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Biztosan törölni szeretnéd ezt a kalandot?")) return;

    const { error } = await supabase
      .from("adventures")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Hiba történt a törlés során");
      console.error(error);
    } else {
      toast.success("Kaland sikeresen törölve!");
      loadAdventures();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Navbar />

      <main className="flex-1 py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold">Admin Panel</h1>
            <div className="flex gap-2">
              <Button onClick={() => navigate("/admin/kaland/uj")}>
                <Plus className="w-4 h-4 mr-2" />
                Új kaland
              </Button>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Kijelentkezés
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {adventures.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">Még nincs kaland</p>
                <Button 
                  onClick={() => navigate("/admin/kaland/uj")} 
                  className="mt-4"
                >
                  Első kaland létrehozása
                </Button>
              </Card>
            ) : (
              adventures.map((adventure) => (
                <Card key={adventure.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{adventure.title}</h3>
                        {adventure.published ? (
                          <span className="text-xs px-2 py-1 bg-green-500/20 text-green-600 dark:text-green-400 rounded">
                            Publikált
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 rounded">
                            Piszkozat
                          </span>
                        )}
                      </div>
                      {adventure.description && (
                        <p className="text-muted-foreground">{adventure.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/admin/kaland/${adventure.id}`)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(adventure.id)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Admin;
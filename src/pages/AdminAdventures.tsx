import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {supabase} from "@/integrations/supabase/client";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
import {toast} from "sonner";
import {Edit, Plus, Shield} from "lucide-react";
import Navbar from "@/components/Navbar.tsx";

const AdminAdventures = () => {
    const navigate = useNavigate();
    const [adventures, setAdventures] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAdventures();
    }, []);

    const loadAdventures = async () => {
        setLoading(true);
        const {data, error} = await supabase
            .from("adventures")
            .select("*")
            .order("created_at", {ascending: false});

        if (error) {
            toast.error("Hiba történt a kalandok betöltésekor");
            return;
        }

        setAdventures(data || []);
        setLoading(false);
    };

    const togglePublished = async (id: string, currentStatus: boolean) => {
        const {error} = await supabase
            .from("adventures")
            .update({published: !currentStatus})
            .eq("id", id);

        if (error) {
            toast.error("Hiba történt a módosítás során");
            return;
        }

        toast.success(
            !currentStatus ? "Kaland publikálva!" : "Kaland visszavonva!"
        );
        loadAdventures();
    };

    const deleteAdventure = async (id: string) => {
        if (!confirm("Biztosan törölni szeretnéd ezt a kalandot?")) return;

        const {error} = await supabase
            .from("adventures")
            .delete()
            .eq("id", id);

        if (error) {
            toast.error("Hiba történt a törlés során");
            return;
        }

        toast.success("Kaland törölve!");
        loadAdventures();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <p>Betöltés...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
            <Navbar/>

            <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <Shield className="w-8 h-8 text-primary"/>
                        <h1 className="text-3xl font-bold">Admin Panel</h1>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold">Kalandok kezelése</h2>
                        <Button onClick={() => navigate("/admin/kaland/uj")}>
                            <Plus className="w-4 h-4 mr-2"/>
                            Új kaland
                        </Button>
                    </div>

                    {adventures.length === 0 ? (
                        <Card className="p-8 text-center">
                            <p className="text-muted-foreground">
                                Még nincsenek kalandok. Hozz létre egyet!
                            </p>
                        </Card>
                    ) : (
                        <div className="grid gap-4">
                            {adventures.map((adventure) => (
                                <Card key={adventure.id} className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <h3 className="text-lg font-semibold">{adventure.title}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {adventure.description
                                                    ? adventure.description.length > 100
                                                        ? `${adventure.description.substring(0, 100)}...`
                                                        : adventure.description
                                                    : "Nincs leírás"}
                                            </p>
                                            <div className="mt-2 flex gap-2">
                    <span
                        className={`text-xs px-2 py-1 rounded ${
                            adventure.published
                                ? "bg-green-500/20 text-green-700 dark:text-green-300"
                                : "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300"
                        }`}
                    >
                      {adventure.published ? "Publikált" : "Vázlat"}
                    </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    navigate(`/admin/kaland/${adventure.id}`)
                                                }
                                            >
                                                <Edit className="w-4 h-4 mr-2"/>
                                                Szerkesztés
                                            </Button>
                                            <Button
                                                variant={adventure.published ? "secondary" : "default"}
                                                size="sm"
                                                onClick={() =>
                                                    togglePublished(adventure.id, adventure.published)
                                                }
                                            >
                                                {adventure.published ? "Visszavonás" : "Publikálás"}
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => deleteAdventure(adventure.id)}
                                            >
                                                Törlés
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default AdminAdventures;

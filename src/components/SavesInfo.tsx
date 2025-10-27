import {Card} from "@/components/ui/card";
import {BookOpenText, Play, Sparkles, Trash2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {supabase} from "@/integrations/supabase/client";
import {useToast} from "@/hooks/use-toast";
import {useNavigate} from "react-router-dom";
import {useState} from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import StatInfo from "@/components/StatInfo.tsx";

interface GameSave {
    id: string;
    adventure_id: string;
    current_section: number;
    health: number;
    skill: number;
    luck: number;
    honor: number;
    inventory: Item[];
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

interface SavesInfoProps {
    saves: GameSave[],
    onSavesChange: (saves: GameSave[]) => void;
}

const SavesInfo = ({saves, onSavesChange}: SavesInfoProps) => {
    const navigate = useNavigate();
    const {toast} = useToast();
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedSave, setSelectedSave] = useState<string | null>(null);

    const handleContinue = (adventureId: string, saveId: string) => {
        navigate(`/jatek/${adventureId}?saveId=${saveId}`);
    };

    const handleDelete = async () => {
        if (!selectedSave) return;

        try {
            const {error} = await supabase
                .from("game_saves")
                .delete()
                .eq("id", selectedSave);

            if (error) throw error;

            toast({
                title: "Siker!",
                description: "Mentés sikeresen törölve!",
            });

            onSavesChange(saves.filter(save => save.id !== selectedSave));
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

    return (
        <>

            {saves.map((save) => (
                <Card key={save.id} className="overflow-hidden">
                    {/* Cover Image */}
                    {save.adventure?.cover_image && (
                        <div
                            className="h-32 bg-cover bg-center"
                            style={{backgroundImage: `url(${save.adventure.cover_image})`}}
                        >
                            <div
                                className="h-full bg-gradient-to-t from-background to-transparent"/>
                        </div>
                    )}

                    <div className="p-6 space-y-4">
                        {/* Adventure Title */}
                        <div>
                            <h3 className="text-xl font-bold mb-1">
                                {save.adventure?.title || "Ismeretlen kaland"}
                            </h3>
                            <div className="text-muted-foreground flex justify-start gap-1">
                                <BookOpenText/> {save.current_section}
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <StatInfo title={"Életerő"}
                                      actualValue={save.health}/>
                            <StatInfo title={"Ügyesség"}
                                      actualValue={save.skill}/>
                            <StatInfo title={"Szerencse"}
                                      actualValue={save.luck}/>
                            <StatInfo title={"Becsület"}
                                      actualValue={save.honor}/>
                        </div>

                        {/* Martial Art */}
                        {save.selected_martial_art && (
                            <div className="border-t pt-4 grid grid-cols-1 gap-1">
                                <h4 className="font-semibold text-sm mb-3">Különleges képesség</h4>
                                <div className="flex items-center justify-start gap-1">
                                    <Sparkles className="w-4 h-4 text-primary"/>
                                    <span className="text-sm">{save.selected_martial_art}</span>
                                </div>
                            </div>
                        )}
                        <div className="border-t pt-4 space-y-3">

                            {/* Last Updated */}
                            <p className="text-xs text-muted-foreground">
                                Utoljára
                                játszva: {new Date(save.updated_at).toLocaleDateString('hu-HU', {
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
                                    <Play className="w-4 h-4 mr-2"/>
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
                                    <Trash2 className="w-4 h-4"/>
                                </Button>
                            </div>
                        </div>
                    </div>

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
                </Card>
            ))}
        </>
    );
};

export default SavesInfo;

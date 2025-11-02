import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog.tsx";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {useState} from "react";
import {Button} from "@/components/ui/button.tsx";
import {Pencil, Plus, Save, Sparkles, Trash2} from "lucide-react";
import {toast} from "sonner";
import Icon from "@/components/Icon.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import ItemsEditor from "@/components/ItemsEditor.tsx";

interface SpecialSkillsEditorProps {
    specialSkills: MartialArt[],
    setSpecialSkills: (specialSkills: MartialArt[]) => void;
}

const SpecialSkillsEditor = ({specialSkills, setSpecialSkills}: SpecialSkillsEditorProps) => {
    const [editingSpecialSkill, setEditingSpecialSkill] = useState<MartialArt | null>(null);
    const [editingSpecialSkillIndex, setEditingSpecialSkillIndex] = useState<number | null>(null);
    const [isSpecialSkillDialogOpen, setIsSpecialSkillDialogOpen] = useState(false);

    const handleAddSpecialSkill = () => {
        setEditingSpecialSkill({
            name: "",
            description: "",
            items: [],
            skillBonus: 0,
            healthBonus: 0,
            luckBonus: 0,
        });
        setEditingSpecialSkillIndex(null);
        setIsSpecialSkillDialogOpen(true);
    };

    const handleEditSpecialSkill = (specialSkill: MartialArt, index: number) => {
        setEditingSpecialSkill(specialSkill);
        setEditingSpecialSkillIndex(index);
        setIsSpecialSkillDialogOpen(true);
    };

    const handleDeleteSpecialSkill = (index: number) => {
        setSpecialSkills(specialSkills.filter((_, i) => i !== index));
    };

    const handleSaveSpecialSkill = () => {
        if (!editingSpecialSkill) return;

        if (!editingSpecialSkill.name || !editingSpecialSkill.name.trim()) {
            toast.error("Add meg a képesség nevét!");
            return;
        }

        if (editingSpecialSkillIndex !== null) {
            // Frissítés
            setSpecialSkills(specialSkills.map((item, i) =>
                i === editingSpecialSkillIndex ? editingSpecialSkill : item
            ));
        } else {
            // Hozzáadás
            setSpecialSkills([...specialSkills, editingSpecialSkill]);
        }

        setIsSpecialSkillDialogOpen(false);
        setEditingSpecialSkill(null);
        setEditingSpecialSkillIndex(null);
    };

    return (
        <>
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Képességek listája</h3>
                <Button onClick={handleAddSpecialSkill}>
                    <Plus className="h-4 w-4 mr-2"/>
                    Új képesség
                </Button>
            </div>

            {specialSkills.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Még nincsenek képesség hozzáadva</p>
            ) : (
                <div className="space-y-2 mt-4">
                    {specialSkills.map((specialSkill, index) => (
                        <Card key={`${specialSkill.name}_${index}`}>
                            <CardContent className="p-4">
                                <div className="flex justify-between items-start">
                                    <div className="mt-1">
                                        <h4 className="font-semibold">
                                            <div className="flex items-center gap-2">
                                                <Sparkles className="text-primary"/> {specialSkill.name}
                                            </div>
                                        </h4>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEditSpecialSkill(specialSkill, index)}
                                        >
                                            <Pencil className="h-4 w-4"/>
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDeleteSpecialSkill(index)}
                                        >
                                            <Trash2 className="h-4 w-4"/>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Képesség szerkesztő Dialog */}
            <Dialog open={isSpecialSkillDialogOpen} onOpenChange={setIsSpecialSkillDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {!editingSpecialSkill?.name ? "Új képesség" : "Képesség szerkesztése"}
                        </DialogTitle>
                    </DialogHeader>

                    {editingSpecialSkill && (
                        <Card className="p-4">
                            <div className="space-y-3 mb-4">
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Label>Név</Label>
                                        <Input
                                            value={editingSpecialSkill.name || ""}
                                            onChange={(e) => {
                                                setEditingSpecialSkill({
                                                    ...editingSpecialSkill,
                                                    name: e.target.value
                                                });
                                            }}
                                            placeholder="Képesség neve"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <Label>Leírás</Label>
                                    <Textarea
                                        value={editingSpecialSkill.description || ""}
                                        onChange={(e) => {
                                            setEditingSpecialSkill({
                                                ...editingSpecialSkill,
                                                description: e.target.value
                                            });
                                        }}
                                        placeholder="Képesség leírása"
                                        rows={2}
                                    />
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <div>
                                        <Label className="flex justify-start gap-1 mb-1"><Icon
                                            type={"Ügyesség"}/>Ügyesség bónusz</Label>
                                        <Input
                                            type="number"
                                            value={editingSpecialSkill.skillBonus || 0}
                                            onChange={(e) => {
                                                setEditingSpecialSkill({
                                                    ...editingSpecialSkill,
                                                    skillBonus: parseInt(e.target.value) || 0
                                                });
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <Label className="flex justify-start gap-1 mb-1"><Icon
                                            type={"Életerő"}/>Életerő bónusz</Label>
                                        <Input
                                            type="number"
                                            value={editingSpecialSkill.healthBonus || 0}
                                            onChange={(e) => {
                                                setEditingSpecialSkill({
                                                    ...editingSpecialSkill,
                                                    healthBonus: parseInt(e.target.value) || 0
                                                });
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <Label className="flex justify-start gap-1 mb-1"><Icon
                                            type={"Szerencse"}/>Szerencse bónusz</Label>
                                        <Input
                                            type="number"
                                            value={editingSpecialSkill.luckBonus || 0}
                                            onChange={(e) => {
                                                setEditingSpecialSkill({
                                                    ...editingSpecialSkill,
                                                    luckBonus: parseInt(e.target.value) || 0
                                                });
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4 mt-4">
                                    <ItemsEditor
                                        items={editingSpecialSkill.items || []}
                                        setItems={(newItems: Item[]): void => {
                                            setEditingSpecialSkill({
                                                ...editingSpecialSkill,
                                                items: newItems
                                            });
                                        }}/>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsSpecialSkillDialogOpen(false)}>
                                    Mégse
                                </Button>
                                <Button onClick={handleSaveSpecialSkill}>
                                    <Save className="w-4 h-4 mr-2"/>
                                    Mentés
                                </Button>
                            </div>
                        </Card>
                    )}
                </DialogContent>
            </Dialog>

        </>
    );

};

export default SpecialSkillsEditor;

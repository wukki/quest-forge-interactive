import {Pencil, Plus, Save, Trash2} from "lucide-react";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useState} from "react";
import {toast} from "sonner";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog.tsx";
import {Checkbox} from "@/components/ui/checkbox.tsx";

interface EditorProps {
    sectionEnemies: SectionEnemy[]
    sectionId: string
    setSectionEnemies: (enemies: SectionEnemy[]) => void;
}

const Editor = ({sectionId, sectionEnemies, setSectionEnemies}: EditorProps) => {
    const [editingEnemy, setEditingEnemy] = useState<SectionEnemy | null>(null);
    const [isEnemyDialogOpen, setIsEnemyDialogOpen] = useState(false);

    const handleAddEnemyToSection = () => {
        setEditingEnemy({
            escape_health: 0,
            luck_failure_section: 0,
            requires_luck_test_on_hit: false,
            id: `new_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            section_id: sectionId || "",
            name: "",
            skill: 6,
            health: 10,
            pre_combat_damage: 0,
            required_martial_art_for_penalty: undefined,
            martial_art_skill_penalty: 0
        });
        setIsEnemyDialogOpen(true);
    };

    const handleEditEnemyInSection = (enemy: SectionEnemy) => {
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
            setSectionEnemies(sectionEnemies.map(e =>
                e.id === editingEnemy.id ? editingEnemy : e
            ));
        } else {
            setSectionEnemies([...sectionEnemies, editingEnemy]);
        }

        setIsEnemyDialogOpen(false);
        setEditingEnemy(null);
    };

    const handleDeleteEnemyFromSection = (enemyId: string) => {
        setSectionEnemies(sectionEnemies.filter(e => e.id !== enemyId));
    };

    return (<>
        <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Ellenségek listája</h3>
            <Button onClick={handleAddEnemyToSection}>
                <Plus className="h-4 w-4 mr-2"/>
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
                                        <Pencil className="h-4 w-4"/>
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDeleteEnemyFromSection(enemy.id)}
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

                        <div className="grid grid-cols-2 gap-4">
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
                            <div>
                                <Label htmlFor="escape_health">Menekülési életerő küszöb (opcionális)</Label>
                                <Input
                                    id="escape_health"
                                    type="number"
                                    value={editingEnemy.escape_health || ''}
                                    placeholder="pl: 4"
                                    onChange={(e) => setEditingEnemy({
                                        ...editingEnemy,
                                        escape_health: e.target.value ? parseInt(e.target.value) : undefined
                                    })}
                                />
                            </div>
                        </div>

                        <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="requires_luck_test"
                                    checked={editingEnemy.requires_luck_test_on_hit || false}
                                    onCheckedChange={(checked) => setEditingEnemy({
                                        ...editingEnemy,
                                        requires_luck_test_on_hit: checked as boolean,
                                        luck_failure_section: checked ? editingEnemy.luck_failure_section : undefined
                                    })}
                                />
                                <Label htmlFor="requires_luck_test" className="cursor-pointer">
                                    Szerencse próba, amikor eltalál
                                </Label>
                            </div>

                            {editingEnemy.requires_luck_test_on_hit && (
                                <div>
                                    <Label htmlFor="luck_failure_section">Fejezet, ha nincs szerencséd</Label>
                                    <Input
                                        id="luck_failure_section"
                                        type="number"
                                        value={editingEnemy.luck_failure_section || ''}
                                        placeholder="pl: 15"
                                        onChange={(e) => setEditingEnemy({
                                            ...editingEnemy,
                                            luck_failure_section: e.target.value ? parseInt(e.target.value) : undefined
                                        })}
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Ha szerencséd van - a harc folytatódik. Ha nincs - erre a fejezetre lapoz.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                            <h4 className="font-medium">Harcművészet módosító</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="required_martial_art">Szükséges képesség</Label>
                                    <Input
                                        id="required_martial_art"
                                        value={editingEnemy.required_martial_art_for_penalty || ''}
                                        placeholder="pl: Karumidzsutszu"
                                        onChange={(e) => setEditingEnemy({
                                            ...editingEnemy,
                                            required_martial_art_for_penalty: e.target.value || undefined
                                        })}
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Ha a játékos ezzel a képességgel rendelkezik, csökken az Ügyesség
                                    </p>
                                </div>
                                <div>
                                    <Label htmlFor="martial_art_penalty">Ügyesség csökkentés</Label>
                                    <Input
                                        id="martial_art_penalty"
                                        type="number"
                                        value={editingEnemy.martial_art_skill_penalty || 0}
                                        onChange={(e) => setEditingEnemy({
                                            ...editingEnemy,
                                            martial_art_skill_penalty: parseInt(e.target.value) || 0
                                        })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setIsEnemyDialogOpen(false)}>
                                Mégse
                            </Button>
                            <Button onClick={handleSaveEnemyToSection}>
                                <Save className="w-4 h-4 mr-2"/>
                                Mentés
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    </>);
};

export default Editor;

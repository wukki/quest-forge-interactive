import {Pencil, Plus, Save, Trash2} from "lucide-react";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useState} from "react";
import {toast} from "sonner";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog.tsx";
import {Checkbox} from "@/components/ui/checkbox.tsx";

interface EditorProps {
    sectionId: string
    sectionChoices: Choice[]
    setSectionChoices: (choices: Choice[]) => void;
    martialArts: MartialArt[]
}

const ChoicesEditor = ({sectionId, sectionChoices, setSectionChoices,martialArts}: EditorProps) => {
    const [editingChoice, setEditingChoice] = useState<Choice | null>(null);
    const [isChoiceDialogOpen, setIsChoiceDialogOpen] = useState(false);

    const handleAddChoiceToSection = () => {
        const uniqueId = `new_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        setEditingChoice({
            id: uniqueId,
            section_id: sectionId || "",
            choice_id: `choice_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
            text: "",
            next_section: 1,
            next_section_on_failure: undefined,
            test_type: "",
            required_item: "",
            required_gold: 0,
            required_martial_art: "",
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

    return (<>

        <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Választások listája</h3>
            <Button onClick={handleAddChoiceToSection}>
                <Plus className="h-4 w-4 mr-2"/>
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
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleEditChoiceInSection(choice)}
                                    >
                                        <Pencil className="h-4 w-4"/>
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDeleteChoiceFromSection(choice.id)}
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

        {/* Választás szerkesztő Dialog */}
        <Dialog open={isChoiceDialogOpen} onOpenChange={setIsChoiceDialogOpen}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {editingChoice?.id.startsWith("new_") ? "Új választás" : "Választás szerkesztése"}
                    </DialogTitle>
                </DialogHeader>

                {editingChoice && (
                    <div>
                        <div className="mb-2">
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

                        <div className="mb-2">
                            <Label htmlFor="choice_text">Választás típusa</Label>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 flex items-center space-x-2">
                                    <Checkbox
                                        id="input-test"
                                        checked={editingChoice.test_type === "Input"}
                                        onCheckedChange={(checked) =>
                                            setEditingChoice({
                                                ...editingChoice,
                                                test_type: checked ? "Input" : null,
                                            })
                                        }
                                    />
                                    <Label htmlFor="input-test" className="cursor-pointer">Input alapú választás
                                        (játékos írja be a választ)</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="luck-test"
                                        checked={editingChoice.test_type === "Szerencse"}
                                        onCheckedChange={(checked) =>
                                            setEditingChoice({
                                                ...editingChoice,
                                                test_type: checked ? "Szerencse" : null,
                                            })
                                        }
                                    />
                                    <Label htmlFor="luck-test" className="cursor-pointer">Szerencse próba</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="luck-test"
                                        checked={editingChoice.test_type === "Ügyesség"}
                                        onCheckedChange={(checked) =>
                                            setEditingChoice({
                                                ...editingChoice,
                                                test_type: checked ? "Ügyesség" : null,
                                            })
                                        }
                                    />
                                    <Label htmlFor="luck-test" className="cursor-pointer">Ügyesség próba</Label>
                                </div>
                            </div>

                            {editingChoice.test_type === "Input" && (
                                <div className="grid grid-cols-1 gap-4">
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
                                </div>
                            )}

                            {(editingChoice.test_type === "Szerencse" || editingChoice.test_type === "Ügyesség") && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="test_modifier">Próba módosító</Label>
                                        <Input
                                            id="test_modifier"
                                            type="number"
                                            value={editingChoice.test_modifier || 0}
                                            onChange={(e) => setEditingChoice({
                                                ...editingChoice,
                                                test_modifier: parseInt(e.target.value) || 0
                                            })}
                                            placeholder="pl. +1, -2..."
                                        />
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Ez hozzáadódik a kockával dobott összeghez
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mb-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="next_section_success">
                                        Következő fejezet {editingChoice.test_type ? '(sikeres)' : ''}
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
                                {editingChoice.test_type && (
                                    <div>
                                        <Label htmlFor="next_section_failure">
                                            Következő fejezet (sikertelen)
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
                                )}
                            </div>
                        </div>

                        <div className="mb-2 border-t mt-4">
                            <Label className="text-base font-semibold ">Előfeltételek (opcionális)</Label>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="required_item">Szükséges tárgy</Label>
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
                                <div>
                                    <Label htmlFor="required_martial_art">Szükséges harci művészet</Label>
                                    <Select
                                        value={editingChoice.required_martial_art || ""}
                                        onValueChange={(value) => setEditingChoice({
                                            ...editingChoice,
                                            required_martial_art: value === "none" ? "" : value
                                        })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Válassz harci művészetet..."/>
                                        </SelectTrigger>
                                        <SelectContent className="bg-background border border-border z-50">
                                            <SelectItem value="none">Nincs előfeltétel</SelectItem>
                                            {martialArts.map((ma) => (
                                                <SelectItem key={ma.name} value={ma.name}>
                                                    {ma.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="col-span-2">
                                    <Label>Szükséges stat</Label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div>
                                            <Label htmlFor="stat_type">Stat típus</Label>
                                            <Select
                                                value={editingChoice.stat_requirement_type || "none"}
                                                onValueChange={(value) => setEditingChoice({
                                                    ...editingChoice,
                                                    stat_requirement_type: (value === "none" ? undefined : value) as Choice['stat_requirement_type']
                                                })}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Válassz..."/>
                                                </SelectTrigger>
                                                <SelectContent className="bg-background border border-border z-50">
                                                    <SelectItem value="none">Nincs feltétel</SelectItem>
                                                    <SelectItem value="health">Életerő</SelectItem>
                                                    <SelectItem value="skill">Ügyesség</SelectItem>
                                                    <SelectItem value="luck">Szerencse</SelectItem>
                                                    <SelectItem value="honor">Becsület</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label htmlFor="stat_operator">Operátor</Label>
                                            <Select
                                                value={editingChoice.stat_requirement_operator || ""}
                                                onValueChange={(value) => setEditingChoice({
                                                    ...editingChoice,
                                                    stat_requirement_operator: (value || undefined) as Choice['stat_requirement_operator']
                                                })}
                                                disabled={!editingChoice.stat_requirement_type}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Válassz..."/>
                                                </SelectTrigger>
                                                <SelectContent className="bg-background border border-border z-50">
                                                    <SelectItem value=">">Nagyobb mint (&gt;)</SelectItem>
                                                    <SelectItem value=">=">Nagyobb vagy egyenlő (≥)</SelectItem>
                                                    <SelectItem value="<">Kisebb mint (&lt;)</SelectItem>
                                                    <SelectItem value="<=">Kisebb vagy egyenlő (≤)</SelectItem>
                                                    <SelectItem value="==">Egyenlő (=)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label htmlFor="stat_value">Érték</Label>
                                            <Input
                                                id="stat_value"
                                                type="number"
                                                value={editingChoice.stat_requirement_value || ""}
                                                onChange={(e) => setEditingChoice({
                                                    ...editingChoice,
                                                    stat_requirement_value: parseInt(e.target.value) || undefined
                                                })}
                                                disabled={!editingChoice.stat_requirement_type}
                                                placeholder="pl. 6"
                                            />
                                        </div>
                                    </div>

                                    {/* Példa szöveg */}
                                    {editingChoice.stat_requirement_type &&
                                        editingChoice.stat_requirement_operator &&
                                        editingChoice.stat_requirement_value !== undefined && (
                                            <p className="text-xs text-muted-foreground bg-muted p-2 rounded">
                                                <strong>Példa:</strong> A választás csak akkor elérhető, ha a
                                                játékos{" "}
                                                <strong>
                                                    {editingChoice.stat_requirement_type === 'health' && 'életereje'}
                                                    {editingChoice.stat_requirement_type === 'skill' && 'ügyessége'}
                                                    {editingChoice.stat_requirement_type === 'luck' && 'szerencséje'}
                                                    {editingChoice.stat_requirement_type === 'honor' && 'becsülete'}
                                                </strong>
                                                {" "}
                                                {editingChoice.stat_requirement_operator === '>' && 'nagyobb mint'}
                                                {editingChoice.stat_requirement_operator === '>=' && 'nagyobb vagy egyenlő mint'}
                                                {editingChoice.stat_requirement_operator === '<' && 'kisebb mint'}
                                                {editingChoice.stat_requirement_operator === '<=' && 'kisebb vagy egyenlő mint'}
                                                {editingChoice.stat_requirement_operator === '==' && 'pontosan egyenlő'}
                                                {" "}
                                                <strong>{editingChoice.stat_requirement_value}</strong>
                                            </p>
                                        )}
                                </div>
                            </div>
                        </div>

                        <div className="mb-2 border-t mt-4 pt-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="show-during-combat"
                                        checked={editingChoice.show_during_combat || false}
                                        onCheckedChange={(checked) =>
                                            setEditingChoice({
                                                ...editingChoice,
                                                show_during_combat: !!checked,
                                            })
                                        }
                                    />
                                    <Label htmlFor="show-during-combat" className="cursor-pointer">Harc közbeni
                                        választás</Label>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setIsChoiceDialogOpen(false)}>
                                Mégse
                            </Button>
                            <Button onClick={handleSaveChoiceToSection}>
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

export default ChoicesEditor;

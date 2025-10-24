import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog.tsx";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {useState} from "react";
import {Button} from "@/components/ui/button.tsx";
import {Pencil, Plus, Save, Trash2} from "lucide-react";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {Checkbox} from "@/components/ui/checkbox.tsx";
import {toast} from "sonner";

interface ItemEditorV2Props {
    items: Item[],
    setItems: (sectionRewards: Item[]) => void;
}

const ItemsEditor = ({items, setItems}: ItemEditorV2Props) => {
    const [editingReward, setEditingReward] = useState<Item | null>(null);
    const [editingRewardIndex, setEditingRewardIndex] = useState<number | null>(null);
    const [isRewardDialogOpen, setIsRewardDialogOpen] = useState(false);

    const handleAddRewardToSection = () => {
        setEditingReward({
            name: '',
            quantity: 1,
            type: 'weapon'
        });
        setEditingRewardIndex(null);
        setIsRewardDialogOpen(true);
    };

    const handleEditRewardInSection = (reward: Item, index: number) => {
        setEditingReward(reward);
        setEditingRewardIndex(index);
        setIsRewardDialogOpen(true);
    };

    const handleDeleteRewardFromSection = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleSaveRewardToSection = () => {
        if (!editingReward) return;

        if (!editingReward.name.trim()) {
            toast.error("Add meg a tárgy nevét!");
            return;
        }

        // Ha arany típusú jutalom és már van arany (és nem ugyanazt szerkesztjük)
        if (editingReward.type === 'gold') {
            const existingGoldIndex = items.findIndex(r => r.type === 'gold');
            if (existingGoldIndex >= 0 && existingGoldIndex !== editingRewardIndex) {
                toast.error("Már van arany jutalom! Szerkeszd azt inkább.");
                return;
            }
        }

        if (editingRewardIndex !== null) {
            // Frissítés
            setItems(items.map((item, i) =>
                i === editingRewardIndex ? editingReward : item
            ));
        } else {
            // Hozzáadás
            setItems([...items, editingReward]);
        }

        setIsRewardDialogOpen(false);
        setEditingReward(null);
        setEditingRewardIndex(null);
    };

    return (
        <>
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Jutalmak listája</h3>
                <Button onClick={handleAddRewardToSection}>
                    <Plus className="h-4 w-4 mr-2"/>
                    Új jutalom
                </Button>
            </div>

            {items.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                    Még nincsenek jutalmak hozzáadva
                </p>
            ) : (
                <div className="space-y-2">
                    {items.map((reward, index) => (
                        <Card key={`${reward.name}_${index}`}>
                            <CardContent className="p-4">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <h4 className="font-semibold">
                                            {reward.type === 'gold' && '💰 '}
                                            {reward.type === 'weapon' && '⚔️ '}
                                            {reward.type === 'tool' && '🔧 '}
                                            {reward.type === 'food' && '🍖 '}
                                            {reward.type === 'companion' && '👥 '}
                                            {reward.name}
                                        </h4>
                                        <p className="text-sm text-muted-foreground">
                                            {reward.type === 'gold' && `${reward.quantity} arany`}
                                            {reward.type === 'weapon' && `Sebzés: ${reward.damage || 0}, ${reward.weaponType || 'N/A'}`}
                                            {reward.type === 'tool' && `Módosítók: +${reward.modifiers?.maxSkill || 0} Skill, +${reward.modifiers?.maxHealth || 0} HP`}
                                            {reward.type === 'food' && `Mennyiség: ${reward.quantity}`}
                                            {reward.type === 'companion' && reward.name}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEditRewardInSection(reward, index)}
                                        >
                                            <Pencil className="h-4 w-4"/>
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDeleteRewardFromSection(index)}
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

            {/* Jutalom szerkesztő Dialog */}
            <Dialog open={isRewardDialogOpen} onOpenChange={setIsRewardDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {!editingReward?.name ? "Új jutalom" : "Jutalom szerkesztése"}
                        </DialogTitle>
                    </DialogHeader>

                    {editingReward && (
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <Label htmlFor="item_type">Típus</Label>
                                    <Select
                                        value={editingReward.type}
                                        onValueChange={(value: 'weapon' | 'tool' | 'food' | 'gold' | 'companion') =>
                                            setEditingReward({
                                                ...editingReward,
                                                type: value,
                                                name: value === 'gold' ? 'Arany' : (value === 'food' ? 'Élelem' : undefined),
                                                weaponType: value === 'weapon' ? 'long_sword' : undefined,
                                                damage: value === 'weapon' ? 0 : undefined,
                                                reusable: value === 'weapon' ? true : undefined,
                                                modifiers: value === 'tool' ? {} : undefined,
                                            })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue/>
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="weapon">Fegyver</SelectItem>
                                            <SelectItem value="tool">Eszköz</SelectItem>
                                            <SelectItem value="food">Élelem</SelectItem>
                                            <SelectItem value="gold">Arany</SelectItem>
                                            <SelectItem value="companion">Társ</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                            </div>
                            <div className="grid grid-cols-2 gap-2">

                                {(editingReward.type !== 'food' && editingReward.type !== 'gold') && (<div>
                                    <Label htmlFor="reward_name">Tárgy neve</Label>
                                    <Input
                                        id="reward_name"
                                        value={editingReward.name}
                                        onChange={(e) => setEditingReward({
                                            ...editingReward,
                                            name: e.target.value
                                        })}
                                        placeholder="pl. Mágikus kard"
                                    />
                                </div>)}
                                <div>
                                    <Label htmlFor="quantity">Mennyiség</Label>
                                    <Input
                                        id="quantity"
                                        type="number"
                                        value={editingReward.quantity}
                                        onChange={(e) =>
                                            setEditingReward({
                                                ...editingReward,
                                                quantity: parseInt(e.target.value) || 1,
                                            })
                                        }
                                    />
                                </div>
                            </div>
                            {editingReward.type === 'weapon' && (
                                <div className="grid grid-cols-2 gap-2">

                                    <div>
                                        <Label htmlFor="weapon_type">Fegyver típus</Label>
                                        <Select
                                            value={editingReward.weaponType || 'long_sword'}
                                            onValueChange={(value: 'long_sword' | 'short_sword' | 'arrow') =>
                                                setEditingReward({
                                                    ...editingReward,
                                                    weaponType: value,
                                                })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="long_sword">Hosszú kard</SelectItem>
                                                <SelectItem value="short_sword">Rövid kard</SelectItem>
                                                <SelectItem value="arrow">Nyílvessző</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="damage">Sebzés</Label>
                                        <Input
                                            id="damage"
                                            type="number"
                                            value={editingReward.damage || 0}
                                            onChange={(e) =>
                                                setEditingReward({
                                                    ...editingReward,
                                                    damage: parseInt(e.target.value) || 0,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="reusable"
                                            checked={editingReward.reusable || false}
                                            onCheckedChange={(checked) =>
                                                setEditingReward({
                                                    ...editingReward,
                                                    reusable: !!checked,
                                                })
                                            }
                                        />
                                        <Label htmlFor="reusable" className="cursor-pointer">
                                            Többször használható
                                        </Label>
                                    </div>
                                </div>
                            )}

                            {editingReward.type === 'tool' && (
                                <div className="space-y-4">
                                    <Label>Módosítók</Label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div>
                                            <Label htmlFor="max_skill">Max Skill</Label>
                                            <Input
                                                id="max_skill"
                                                type="number"
                                                value={editingReward.modifiers?.maxSkill || 0}
                                                onChange={(e) =>
                                                    setEditingReward({
                                                        ...editingReward,
                                                        modifiers: {
                                                            ...editingReward.modifiers,
                                                            maxSkill: parseInt(e.target.value) || 0,
                                                        },
                                                    })
                                                }
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="max_health">Max Health</Label>
                                            <Input
                                                id="max_health"
                                                type="number"
                                                value={editingReward.modifiers?.maxHealth || 0}
                                                onChange={(e) =>
                                                    setEditingReward({
                                                        ...editingReward,
                                                        modifiers: {
                                                            ...editingReward.modifiers,
                                                            maxHealth: parseInt(e.target.value) || 0,
                                                        },
                                                    })
                                                }
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="max_luck">Max Luck</Label>
                                            <Input
                                                id="max_luck"
                                                type="number"
                                                value={editingReward.modifiers?.maxLuck || 0}
                                                onChange={(e) =>
                                                    setEditingReward({
                                                        ...editingReward,
                                                        modifiers: {
                                                            ...editingReward.modifiers,
                                                            maxLuck: parseInt(e.target.value) || 0,
                                                        },
                                                    })
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsRewardDialogOpen(false)}>
                                    Mégse
                                </Button>
                                <Button onClick={handleSaveRewardToSection}>
                                    <Save className="w-4 h-4 mr-2"/>
                                    Mentés
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

        </>
    );

};

export default ItemsEditor;

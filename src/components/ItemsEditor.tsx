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
import Icon from "@/components/Icon.tsx";
import {ItemType} from "@/types/item-type.ts";
import {WeaponType} from "@/types/weapon-type.ts";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs.tsx";

interface ItemsEditorProps {
    items: Item[],
    setItems: (sectionRewards: Item[]) => void;
}

const ItemsEditor = ({items, setItems}: ItemsEditorProps) => {
    const [editingReward, setEditingReward] = useState<Item | null>(null);
    const [editingRewardIndex, setEditingRewardIndex] = useState<number | null>(null);
    const [isRewardDialogOpen, setIsRewardDialogOpen] = useState(false);

    const handleAddRewardToSection = () => {
        setEditingReward({
            name: '',
            quantity: 1,
            type: ItemType.weapon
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

        // Ha van modifier de nincs név, akkor csak stat módosítás
        const hasModifiers = editingReward.modifiers && (
            editingReward.modifiers.currentHealth ||
            editingReward.modifiers.currentSkill ||
            editingReward.modifiers.currentLuck ||
            editingReward.modifiers.currentHonor ||
            editingReward.modifiers.maxHealth ||
            editingReward.modifiers.maxSkill ||
            editingReward.modifiers.maxLuck ||
            editingReward.modifiers.maxHonor
        );

        if (!editingReward.name || !editingReward.name.trim()) {
            toast.error("Add meg a tárgy nevét vagy legalább egy módosítót!");
            return;
        }

        // Ha arany típusú módosító és már van arany (és nem ugyanazt szerkesztjük)
        if (editingReward.type === ItemType.gold) {
            const existingGoldIndex = items.findIndex(r => r.type === ItemType.gold);
            if (existingGoldIndex >= 0 && existingGoldIndex !== editingRewardIndex) {
                toast.error("Már van arany módosító! Szerkeszd azt inkább.");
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
                <h3 className="text-lg font-semibold">Módosítók listája</h3>
                <Button onClick={handleAddRewardToSection}>
                    <Plus className="h-4 w-4 mr-2"/>
                    Új módosító
                </Button>
            </div>

            {items.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                    Még nincsenek módosítók hozzáadva
                </p>
            ) : (
                <div className="space-y-2">
                    {items.map((reward, index) => (
                        <Card key={`${reward.name}_${index}`}>
                            <CardContent className="p-4">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <h4 className="font-semibold">
                                            <div className="flex items-center gap-2">
                                                <Icon type={reward.type}/> {reward.name}
                                            </div>
                                        </h4>
                                        <p className="text-sm text-muted-foreground">
                                            {ItemType.weapon === reward.type && `Sebzés: ${reward.damage || 0}, ${reward.weaponType || 'N/A'}`}
                                            {ItemType.tool === reward.type && `Módosítók: +${reward.modifiers?.maxSkill || 0} ügyesség, +${reward.modifiers?.maxHealth || 0} élet, +${reward.modifiers?.maxLuck || 0} szerencse, +${reward.modifiers?.maxHonor || 0} becsület`}
                                            {ItemType.gold === reward.type && `Mennyiség: ${reward.quantity}`}
                                            {ItemType.food === reward.type && `Mennyiség: ${reward.quantity}, Gyógyít: ${reward.healingValue || 2} élet`}
                                            {ItemType.stat === reward.type && (
                                                    <span>
                                                    {(reward.modifiers?.currentHealth || reward.modifiers?.currentSkill || reward.modifiers?.currentLuck || reward.modifiers?.currentHonor) && (
                                                        <>
                                                            Azonnali:
                                                            {reward.modifiers?.currentHealth && ` ${reward.modifiers.currentHealth > 0 ? '+' : ''}${reward.modifiers.currentHealth} élet`}
                                                            {reward.modifiers?.currentSkill && `, ${reward.modifiers.currentSkill > 0 ? '+' : ''}${reward.modifiers.currentSkill} ügyesség`}
                                                            {reward.modifiers?.currentLuck && `, ${reward.modifiers.currentLuck > 0 ? '+' : ''}${reward.modifiers.currentLuck} szerencse`}
                                                            {reward.modifiers?.currentHonor && `, ${reward.modifiers.currentHonor > 0 ? '+' : ''}${reward.modifiers.currentHonor} becsület`}
                                                        </>
                                                    )}
                                                    {(reward.modifiers?.maxHealth || reward.modifiers?.maxSkill || reward.modifiers?.maxLuck || reward.modifiers?.maxHonor) && (
                                                        <>
                                                            {(reward.modifiers?.currentHealth || reward.modifiers?.currentSkill || reward.modifiers?.currentLuck || reward.modifiers?.currentHonor) && ' | '}
                                                            Max:
                                                            {reward.modifiers?.maxHealth && ` +${reward.modifiers.maxHealth} élet`}
                                                            {reward.modifiers?.maxSkill && `, +${reward.modifiers.maxSkill} ügyesség`}
                                                            {reward.modifiers?.maxLuck && `, +${reward.modifiers.maxLuck} szerencse`}
                                                            {reward.modifiers?.maxHonor && `, +${reward.modifiers.maxHonor} becsület`}
                                                        </>
                                                    )}
                                                </span>
                                            )}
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

            {/* Módosító szerkesztő Dialog */}
            <Dialog open={isRewardDialogOpen} onOpenChange={setIsRewardDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {!editingReward?.name ? "Új módosító" : "Módosító szerkesztése"}
                        </DialogTitle>
                    </DialogHeader>

                    {editingReward && (
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <Label htmlFor="item_type">Típus</Label>
                                    <Select
                                        value={editingReward.type}
                                        onValueChange={(value: ItemType) => {
                                            let name = '';
                                            switch (value) {
                                                case ItemType.weapon:
                                                case ItemType.protection:
                                                case ItemType.companion:
                                                case ItemType.tool:
                                                case ItemType.jewelry:
                                                    break;
                                                case ItemType.food:
                                                    name = 'Élelem';
                                                    break;
                                                case ItemType.gold:
                                                    name = 'Arany';
                                                    break;
                                                case ItemType.stat:
                                                    name = 'Stat';
                                                    break;
                                            }
                                            setEditingReward({
                                                ...editingReward,
                                                type: value,
                                                name: name,
                                                weaponType: value === ItemType.weapon ? WeaponType.longSword : undefined,
                                                damage: value === ItemType.weapon ? 0 : undefined,
                                                reusable: value === ItemType.weapon ? true : undefined,
                                                healingValue: value === ItemType.food ? 2 : undefined,
                                                modifiers: value === ItemType.tool ? {} : undefined,
                                            });
                                        }
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue/>
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={`${ItemType.weapon}`}>Fegyver</SelectItem>
                                            <SelectItem value={`${ItemType.protection}`}>Védelem</SelectItem>
                                            <SelectItem value={`${ItemType.companion}`}>Társ</SelectItem>
                                            <SelectItem value={`${ItemType.tool}`}>Eszköz</SelectItem>
                                            <SelectItem value={`${ItemType.jewelry}`}>Ékszer</SelectItem>
                                            <SelectItem value={`${ItemType.food}`}>Élelem</SelectItem>
                                            <SelectItem value={`${ItemType.gold}`}>Arany</SelectItem>
                                            <SelectItem value={`${ItemType.stat}`}>Stat</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {(editingReward.type !== ItemType.food && editingReward.type !== ItemType.gold && editingReward.type !== ItemType.stat) && (
                                    <div>
                                        <Label htmlFor="reward_name">Tárgy neve</Label>
                                        <Input
                                            id="reward_name"
                                            value={editingReward.name || ''}
                                            onChange={(e) => setEditingReward({
                                                ...editingReward,
                                                name: e.target.value
                                            })}
                                            placeholder="pl. Mágikus kard"
                                        />
                                    </div>)}
                                {(editingReward.type !== ItemType.stat) && (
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
                                    </div>)}
                            </div>
                            {editingReward.type === ItemType.weapon && (
                                <div className="grid grid-cols-2 gap-2">

                                    <div>
                                        <Label htmlFor="weapon_type">Fegyver típus</Label>
                                        <Select
                                            value={editingReward.weaponType || WeaponType.longSword}
                                            onValueChange={(value: WeaponType) =>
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
                                                <SelectItem value={`${WeaponType.longSword}`}>Hosszú kard</SelectItem>
                                                <SelectItem value={`${WeaponType.shortSword}`}>Rövid kard</SelectItem>
                                                <SelectItem value={`${WeaponType.arrow}`}>Nyílvessző</SelectItem>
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

                            {editingReward.type === ItemType.food && (
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <Label htmlFor="healing_value">Gyógyító érték</Label>
                                        <Input
                                            id="healing_value"
                                            type="number"
                                            value={editingReward.healingValue || 2}
                                            onChange={(e) =>
                                                setEditingReward({
                                                    ...editingReward,
                                                    healingValue: parseInt(e.target.value) || 2,
                                                })
                                            }
                                            placeholder="2"
                                        />
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Mennyit gyógyít a karakter, ha elfogyasztja
                                        </p>
                                    </div>
                                </div>
                            )}

                            {editingReward.type === ItemType.stat && (
                                <div className="space-y-4">
                                    <Label>Módosítók</Label>
                                    <Tabs defaultValue="instant" className="w-full">
                                        <TabsList className="grid w-full grid-cols-2">
                                            <TabsTrigger value="instant">Azonnali hatás</TabsTrigger>
                                            <TabsTrigger value="permanent">Állandó bónusz</TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="instant" className="space-y-4">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <Label htmlFor="current_health">Élet módosítás</Label>
                                                    <Input
                                                        id="current_health"
                                                        type="number"
                                                        placeholder="pl. +3 vagy -2"
                                                        value={editingReward.modifiers?.currentHealth || 0}
                                                        onChange={(e) =>
                                                            setEditingReward({
                                                                ...editingReward,
                                                                modifiers: {
                                                                    ...editingReward.modifiers,
                                                                    currentHealth: parseInt(e.target.value) || 0,
                                                                },
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="current_skill">Ügyesség módosítás</Label>
                                                    <Input
                                                        id="current_skill"
                                                        type="number"
                                                        placeholder="pl. +2 vagy -1"
                                                        value={editingReward.modifiers?.currentSkill || 0}
                                                        onChange={(e) =>
                                                            setEditingReward({
                                                                ...editingReward,
                                                                modifiers: {
                                                                    ...editingReward.modifiers,
                                                                    currentSkill: parseInt(e.target.value) || 0,
                                                                },
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="current_luck">Szerencse módosítás</Label>
                                                    <Input
                                                        id="current_luck"
                                                        type="number"
                                                        placeholder="pl. +1 vagy -2"
                                                        value={editingReward.modifiers?.currentLuck || 0}
                                                        onChange={(e) =>
                                                            setEditingReward({
                                                                ...editingReward,
                                                                modifiers: {
                                                                    ...editingReward.modifiers,
                                                                    currentLuck: parseInt(e.target.value) || 0,
                                                                },
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="current_honor">Becsület módosítás</Label>
                                                    <Input
                                                        id="current_honor"
                                                        type="number"
                                                        placeholder="pl. +1 vagy -2"
                                                        value={editingReward.modifiers?.currentHonor || 0}
                                                        onChange={(e) =>
                                                            setEditingReward({
                                                                ...editingReward,
                                                                modifiers: {
                                                                    ...editingReward.modifiers,
                                                                    currentHonor: parseInt(e.target.value) || 0,
                                                                },
                                                            })
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="permanent" className="space-y-4">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <Label htmlFor="max_health">Max Élet</Label>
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
                                                    <Label htmlFor="max_skill">Max Ügyesség</Label>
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
                                                    <Label htmlFor="max_luck">Max Szerencse</Label>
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
                                                <div>
                                                    <Label htmlFor="max_honor">Max Becsület</Label>
                                                    <Input
                                                        id="max_honor"
                                                        type="number"
                                                        value={editingReward.modifiers?.maxHonor || 0}
                                                        onChange={(e) =>
                                                            setEditingReward({
                                                                ...editingReward,
                                                                modifiers: {
                                                                    ...editingReward.modifiers,
                                                                    maxHonor: parseInt(e.target.value) || 0,
                                                                },
                                                            })
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </TabsContent>
                                    </Tabs>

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

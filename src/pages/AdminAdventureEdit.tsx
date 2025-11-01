import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {supabase} from "@/integrations/supabase/client";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import {Switch} from "@/components/ui/switch";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {toast} from "sonner";
import {ArrowLeft, Loader2, Save, X} from "lucide-react";
import Navbar from "@/components/Navbar";
import Icon from "@/components/Icon.tsx";
import SpecialSkillsEditor from "@/components/SpecialSkillsEditor.tsx";

const AdminAdventureEdit = () => {
    const navigate = useNavigate();
    const {id} = useParams();
    const isNew = id === "uj";

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [stats, setStats] = useState({
        totalSections: 0,
        totalEnemies: 0,
        totalChoices: 0,
    });

  const [adventure, setAdventure] = useState({
    title: "",
    description: "",
    cover_image: "",
    categories: [] as string[],
    starting_skill: 9,
    starting_health: 20,
    starting_luck: 10,
    starting_honor: 10,
    published: false,
    death_section: null as number | null,
    dishonor_section: null as number | null,
  });

    const [specialSkills, setSpecialSkills] = useState<any[]>([]);

    useEffect(() => {
        checkAuth();
        if (!isNew && id) {
            loadAdventure();
        }
    }, [id]);

    const checkAuth = async () => {
        const {data: {session}} = await supabase.auth.getSession();

        if (!session) {
            toast.error("Kérlek jelentkezz be!");
            navigate("/auth");
            return;
        }

        const {data: roles} = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", session.user.id)
            .eq("role", "admin")
            .maybeSingle();

        if (!roles) {
            toast.error("Nincs jogosultságod!");
            navigate("/");
        }
    };

    const loadAdventure = async () => {
        if (!id) return;

        const {data, error} = await supabase
            .from("adventures")
            .select(`
        *,
        special_skills (
          *,
          reward_items:reward_items!special_skill_id (*)
        )
      `)
            .eq("id", id)
            .single();

        if (error) {
            toast.error("Hiba a kaland betöltésekor");
            console.error(error);
            navigate("/admin");
        } else {
      setAdventure({
        ...data,
        categories: Array.isArray(data.categories) ? data.categories as string[] : [],
        death_section: data.death_section || null,
        dishonor_section: data.dishonor_section || null,
      });

            // Convert special_skills from DB to UI format
            const skills = (data.special_skills || []).map((skill: any) => ({
                id: skill.id,
                name: skill.name,
                description: skill.description,
                skillBonus: skill.skill_bonus,
                luckBonus: skill.luck_bonus,
                healthBonus: skill.health_bonus,
                items: (skill.reward_items || []).map((item: any) => ({
                    name: item.name,
                    quantity: item.quantity,
                    type: item.type,
                    weaponType: item.weapon_type,
                    damage: item.damage,
                    reusable: item.reusable,
                    modifiers: item.modifiers,
                })),
            }));
            setSpecialSkills(skills);

            await loadStats();
        }
        setLoading(false);
    };

    const loadStats = async () => {
        if (!id || isNew) return;

        try {
            // Count sections
            const {count: sectionsCount} = await supabase
                .from("sections")
                .select("*", {count: "exact", head: true})
                .eq("adventure_id", id);

            // Count enemies
            const {count: enemiesCount} = await supabase
                .from("enemies")
                .select("*", {count: "exact", head: true})
                .in("section_id",
                    (await supabase
                        .from("sections")
                        .select("id")
                        .eq("adventure_id", id))
                        .data?.map(s => s.id) || []
                );

            // Count choices
            const {count: choicesCount} = await supabase
                .from("choices")
                .select("*", {count: "exact", head: true})
                .in("section_id",
                    (await supabase
                        .from("sections")
                        .select("id")
                        .eq("adventure_id", id))
                        .data?.map(s => s.id) || []
                );

            setStats({
                totalSections: sectionsCount || 0,
                totalEnemies: enemiesCount || 0,
                totalChoices: choicesCount || 0,
            });
        } catch (error) {
            console.error("Error loading stats:", error);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error("Csak képfájlokat tölthetsz fel!");
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("A fájl mérete maximum 5MB lehet!");
            return;
        }

        setUploading(true);

        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
            const filePath = `${fileName}`;

            const {error: uploadError} = await supabase.storage
                .from('adventure-covers')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const {data: {publicUrl}} = supabase.storage
                .from('adventure-covers')
                .getPublicUrl(filePath);

            setAdventure({...adventure, cover_image: publicUrl});
            toast.success("Borítókép feltöltve!");
        } catch (error) {
            console.error("Error uploading file:", error);
            toast.error("Hiba a fájl feltöltésekor");
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveCover = async () => {
        if (!adventure.cover_image) return;

        try {
            // Extract file path from URL
            const url = new URL(adventure.cover_image);
            const pathParts = url.pathname.split('/');
            const fileName = pathParts[pathParts.length - 1];

            await supabase.storage
                .from('adventure-covers')
                .remove([fileName]);

            setAdventure({...adventure, cover_image: ""});
            toast.success("Borítókép törölve!");
        } catch (error) {
            console.error("Error removing cover:", error);
            toast.error("Hiba a borítókép törlésekor");
        }
    };

    const handleSave = async () => {
        if (!adventure.title.trim()) {
            toast.error("Add meg a kaland címét!");
            return;
        }

        setSaving(true);

        try {
    const adventureData = {
      title: adventure.title,
      description: adventure.description,
      cover_image: adventure.cover_image,
      categories: adventure.categories as any,
      starting_skill: adventure.starting_skill,
      starting_health: adventure.starting_health,
      starting_luck: adventure.starting_luck,
      starting_honor: adventure.starting_honor,
      published: adventure.published,
      death_section: adventure.death_section,
      dishonor_section: adventure.dishonor_section,
    };

            let adventureId = id;

            if (isNew) {
                const {data: newAdventure, error} = await supabase
                    .from("adventures")
                    .insert([adventureData])
                    .select()
                    .single();

                if (error) throw error;
                adventureId = newAdventure.id;
                toast.success("Kaland sikeresen létrehozva!");
            } else {
                const {error} = await supabase
                    .from("adventures")
                    .update(adventureData)
                    .eq("id", id);

                if (error) throw error;
            }

            // Save special skills
            for (const skill of specialSkills) {
                if (skill.id) {
                    // Update existing skill
                    const {error: skillError} = await supabase
                        .from("special_skills")
                        .update({
                            name: skill.name,
                            description: skill.description,
                            skill_bonus: skill.skillBonus || 0,
                            luck_bonus: skill.luckBonus || 0,
                            health_bonus: skill.healthBonus || 0,
                        })
                        .eq("id", skill.id);

                    if (skillError) throw skillError;

                    // Delete old items
                    await supabase
                        .from("reward_items")
                        .delete()
                        .eq("special_skill_id", skill.id);

                    // Insert new items
                    if (skill.items && skill.items.length > 0) {
                        const {error: itemsError} = await supabase
                            .from("reward_items")
                            .insert(
                                skill.items.map((item: Item) => ({
                                    special_skill_id: skill.id,
                                    name: item.name,
                                    quantity: item.quantity,
                                    type: item.type,
                                    weapon_type: item.weaponType,
                                    damage: item.damage,
                                    reusable: item.reusable,
                                    modifiers: item.modifiers,
                                }))
                            );

                        if (itemsError) throw itemsError;
                    }
                } else {
                    // Insert new skill
                    const {data: newSkill, error: skillError} = await supabase
                        .from("special_skills")
                        .insert({
                            adventure_id: adventureId,
                            name: skill.name,
                            description: skill.description,
                            skill_bonus: skill.skillBonus || 0,
                            luck_bonus: skill.luckBonus || 0,
                            health_bonus: skill.healthBonus || 0,
                        })
                        .select()
                        .single();

                    if (skillError) throw skillError;

                    // Insert items
                    if (skill.items && skill.items.length > 0) {
                        const {error: itemsError} = await supabase
                            .from("reward_items")
                            .insert(
                                skill.items.map((item: Item) => ({
                                    special_skill_id: newSkill.id,
                                    name: item.name,
                                    quantity: item.quantity,
                                    type: item.type,
                                    weapon_type: item.weaponType,
                                    damage: item.damage,
                                    reusable: item.reusable,
                                    modifiers: item.modifiers,
                                }))
                            );

                        if (itemsError) throw itemsError;
                    }
                }
            }

            // Delete removed skills
            if (!isNew) {
                const existingSkillIds = specialSkills.filter(s => s.id).map(s => s.id);
                const {error: deleteError} = await supabase
                    .from("special_skills")
                    .delete()
                    .eq("adventure_id", id)
                    .not("id", "in", `(${existingSkillIds.join(",")})`);

                if (deleteError && existingSkillIds.length > 0) {
                    console.error("Error deleting removed skills:", deleteError);
                }
            }

            toast.success(isNew ? "Kaland sikeresen létrehozva!" : "Kaland sikeresen frissítve!");
            navigate("/admin");
        } catch (error) {
            console.error("Error saving adventure:", error);
            toast.error("Hiba történt a mentés során");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin"/>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
            <Navbar/>

            <main className="flex-1 py-8 px-4">
                <div className="container mx-auto max-w-4xl">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
                                <ArrowLeft className="w-4 h-4"/>
                            </Button>
                            <h1 className="text-4xl font-bold">
                                {isNew ? "Új kaland" : "Kaland szerkesztése"}
                            </h1>
                        </div>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2"/>
                            ) : (
                                <Save className="w-4 h-4 mr-2"/>
                            )}
                            Mentés
                        </Button>
                    </div>

                    <Card className="p-6">
                        <div className="space-y-6">
                            <div>
                                <Label htmlFor="title">Cím *</Label>
                                <Input
                                    id="title"
                                    value={adventure.title}
                                    onChange={(e) => setAdventure({...adventure, title: e.target.value})}
                                    placeholder="Kaland címe"
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="description">Leírás</Label>
                                    <Textarea className="min-h-96"
                                              id="description"
                                              value={adventure.description || ""}
                                              onChange={(e) => setAdventure({
                                                  ...adventure,
                                                  description: e.target.value
                                              })}
                                              placeholder="Kaland leírása"
                                              rows={8}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="cover_image">Borítókép</Label>
                                    <div className="space-y-4">
                                        {adventure.cover_image ? (
                                            <div className="relative inline-block">
                                                <img
                                                    src={adventure.cover_image}
                                                    alt="Borítókép előnézet"
                                                    className="w-full rounded-lg border max-h-96"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="absolute top-2 right-2"
                                                    onClick={handleRemoveCover}
                                                >
                                                    <X className="w-4 h-4"/>
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-4">
                                                <Input
                                                    id="cover_image"
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileUpload}
                                                    disabled={uploading}
                                                />
                                                {uploading && <Loader2 className="w-4 h-4 animate-spin"/>}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="categories">Kategóriák (vesszővel elválasztva)</Label>
                                <Input
                                    id="categories"
                                    value={adventure.categories.join(", ")}
                                    onChange={(e) => setAdventure({
                                        ...adventure,
                                        categories: e.target.value.split(",").map(c => c.trim()).filter(c => c.length > 0)
                                    })}
                                    placeholder="pl. Fantasy, Kaland, Horror"
                                />
                            </div>

                            <div className="pt-4 border-t">
                                <Tabs defaultValue="character" className="w-full">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="character">Karakter adatai</TabsTrigger>
                                        <TabsTrigger value="abilities">Különleges képességek</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="character" className="mt-6">
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            <div>
                                                <Label htmlFor="skill" className="flex justify-start gap-1 mb-1"><Icon
                                                    type={"Ügyesség"}/>Ügyesség</Label>
                                                <Input
                                                    id="skill"
                                                    type="number"
                                                    value={adventure.starting_skill}
                                                    onChange={(e) => setAdventure({
                                                        ...adventure,
                                                        starting_skill: parseInt(e.target.value)
                                                    })}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="health" className="flex justify-start gap-1 mb-1"><Icon
                                                    type={"Életerő"}/>Életerő</Label>
                                                <Input
                                                    id="health"
                                                    type="number"
                                                    value={adventure.starting_health}
                                                    onChange={(e) => setAdventure({
                                                        ...adventure,
                                                        starting_health: parseInt(e.target.value)
                                                    })}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="luck" className="flex justify-start gap-1 mb-1"><Icon
                                                    type={"Szerencse"}/>Szerencse</Label>
                                                <Input
                                                    id="luck"
                                                    type="number"
                                                    value={adventure.starting_luck}
                                                    onChange={(e) => setAdventure({
                                                        ...adventure,
                                                        starting_luck: parseInt(e.target.value)
                                                    })}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="honor" className="flex justify-start gap-1 mb-1"><Icon
                                                    type={"Becsület"}/>Becsület</Label>
                                                <Input
                                                    id="honor"
                                                    type="number"
                                                    value={adventure.starting_honor}
                                                    onChange={(e) => setAdventure({
                                                        ...adventure,
                                                        starting_honor: parseInt(e.target.value)
                                                    })}
                                                />
                                            </div>
                                        </div>

                                        <div className="col-span-2 md:col-span-3 border-t pt-4 mt-4">
                                            <h3 className="font-semibold mb-4">Game Over szekciók</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="death_section">
                                                        Halál szekció (health = 0)
                                                    </Label>
                                                    <Input
                                                        id="death_section"
                                                        type="number"
                                                        value={adventure.death_section || ""}
                                                        onChange={(e) => setAdventure({
                                                            ...adventure, 
                                                            death_section: e.target.value ? parseInt(e.target.value) : null
                                                        })}
                                                        placeholder="pl. 999"
                                                    />
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Üresen hagyva: nincs automatikus átirányítás
                                                    </p>
                                                </div>
                                                
                                                <div>
                                                    <Label htmlFor="dishonor_section">
                                                        Becsületvesztés szekció (honor = 0)
                                                    </Label>
                                                    <Input
                                                        id="dishonor_section"
                                                        type="number"
                                                        value={adventure.dishonor_section || ""}
                                                        onChange={(e) => setAdventure({
                                                            ...adventure, 
                                                            dishonor_section: e.target.value ? parseInt(e.target.value) : null
                                                        })}
                                                        placeholder="pl. 998"
                                                    />
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Üresen hagyva: nincs automatikus átirányítás
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="abilities" className="mt-6">
                                        <SpecialSkillsEditor specialSkills={specialSkills}
                                                             setSpecialSkills={(newSpecialSkills: MartialArt[]): void => {
                                                                 setSpecialSkills(newSpecialSkills);
                                                             }}/>
                                    </TabsContent>
                                </Tabs>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t">
                                <Label htmlFor="published">Publikált</Label>
                                <Switch
                                    id="published"
                                    checked={adventure.published}
                                    onCheckedChange={(checked) => setAdventure({...adventure, published: checked})}
                                />
                            </div>

                            <div className="pt-4 border-t">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold">Fejezetek és választások</h3>
                                    <Button
                                        variant="outline"
                                        onClick={() => navigate(`/admin/kaland/${id}/fejezetek`)}
                                        disabled={isNew}
                                    >
                                        Fejezetek szerkesztése
                                    </Button>
                                </div>
                                {isNew && (
                                    <p className="text-sm text-muted-foreground">
                                        Mentsd el a kalandot, hogy szerkeszthesd a fejezeteket!
                                    </p>
                                )}
                            </div>
                        </div>
                    </Card>

                    {!isNew && (
                        <Card className="p-6 mt-6">
                            <h3 className="text-xl font-semibold mb-4">Statisztika</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                                    <div className="text-3xl font-bold text-primary">{stats.totalSections}</div>
                                    <div className="text-sm text-muted-foreground mt-1">Fejezet</div>
                                </div>
                                <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                                    <div className="text-3xl font-bold text-primary">{stats.totalEnemies}</div>
                                    <div className="text-sm text-muted-foreground mt-1">Ellenség</div>
                                </div>
                                <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                                    <div className="text-3xl font-bold text-primary">{stats.totalChoices}</div>
                                    <div className="text-sm text-muted-foreground mt-1">Választás</div>
                                </div>
                            </div>
                        </Card>
                    )}
                </div>
            </main>
        </div>
    );
};

export default AdminAdventureEdit;
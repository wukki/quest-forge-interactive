import {useEffect, useState} from "react";
import {useNavigate, useParams, useSearchParams} from "react-router-dom";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Input} from "@/components/ui/input";
import {ArrowLeft, BookOpen,} from "lucide-react";
import {toast} from "sonner";
import Navbar from "@/components/Navbar";
import CharacterSheet from "@/components/CharacterSheet";
import MultipleCombat from "@/components/MultipleCombat";
import {supabase} from "@/integrations/supabase/client";
import {CombatStatus} from "@/types/CombatStatus.ts";
import {rollDices} from "@/utils/rollDice.ts";
import {ItemType} from "@/types/item-type.ts";

const GamePlay = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // Helper functions for stat requirements
    const checkStatRequirement = (choice: Choice, playerStats: PlayerStats): boolean => {
        if (!choice.stat_requirement_type ||
            !choice.stat_requirement_operator ||
            choice.stat_requirement_value == null) {
            return true; // nincs feltétel = mindig OK
        }

        let playerValue: number;
        switch (choice.stat_requirement_type) {
            case 'health':
                playerValue = playerStats.health;
                break;
            case 'skill':
                playerValue = playerStats.skill;
                break;
            case 'luck':
                playerValue = playerStats.luck;
                break;
            case 'honor':
                playerValue = playerStats.honor;
                break;
            default:
                return true;
        }

        switch (choice.stat_requirement_operator) {
            case '>':
                return playerValue > choice.stat_requirement_value;
            case '>=':
                return playerValue >= choice.stat_requirement_value;
            case '<':
                return playerValue < choice.stat_requirement_value;
            case '<=':
                return playerValue <= choice.stat_requirement_value;
            case '==':
                return playerValue === choice.stat_requirement_value;
            default:
                return true;
        }
    };

    const formatStatRequirement = (choice: Choice): string => {
        if (!choice.stat_requirement_type) return '';

        const statNames: Record<string, string> = {
            health: 'Életerő',
            skill: 'Ügyesség',
            luck: 'Szerencse',
            honor: 'Becsület'
        };

        const operators: Record<string, string> = {
            '>': '>',
            '>=': '≥',
            '<': '<',
            '<=': '≤',
            '==': '='
        };

        return `${statNames[choice.stat_requirement_type]} ${operators[choice.stat_requirement_operator]} ${choice.stat_requirement_value}`;
    };

    // All useState hooks
    const [adventure, setAdventure] = useState<any>(null);
    const [sections, setSections] = useState<Section>({
        id: "",
        image_url: "",
        reward_items: [],
        section_number: 0,
        section_type: undefined,
        text: ""
    });
    const [loading, setLoading] = useState(true);
    const [characterCreated, setCharacterCreated] = useState(false);
    const [martialArtSelected, setMartialArtSelected] = useState(false);
    const [selectedMartialArt, setSelectedMartialArt] = useState<MartialArt>(null);
    const [currentSection, setCurrentSection] = useState(1);
    const [currentSaveId, setCurrentSaveId] = useState<string | null>(null);
    const [playerStats, setPlayerStats] = useState({
        health: 24,
        maxHealth: 24,
        skill: 12,
        maxSkill: 12,
        luck: 10,
        maxLuck: 10,
        honor: 10,
        maxHonor: 10
    });
    const [inventory, setInventory] = useState<Item[]>([]);
    const [multipleCombat, setMultipleCombat] = useState<any>(null);
    const [combatStatus, setCombatStatus] = useState<CombatStatus>(null);
    const [inputAnswers, setInputAnswers] = useState<Record<string, string>>({});
    const [activeWeapon, setActiveWeapon] = useState<Item | null>(null);

    const currentStory = sections[currentSection];

    // All useEffect hooks
    useEffect(() => {
        loadAdventure();
    }, [id]);

    useEffect(() => {
        if (adventure && !characterCreated) {
            setPlayerStats({
                health: adventure.starting_health,
                maxHealth: adventure.starting_health,
                skill: adventure.starting_skill,
                maxSkill: adventure.starting_skill,
                luck: adventure.starting_luck,
                maxLuck: adventure.starting_luck,
                honor: adventure.starting_honor,
                maxHonor: adventure.starting_honor
            });
            setInventory(mergeInventory(Array.isArray(adventure.starting_inventory) ? adventure.starting_inventory : []));
            setCharacterCreated(true);
        }
    }, [adventure, characterCreated]);

    function mergeInventory(rewardItems: Item[]) {
        return (prev: Item[]) => {
            const currentInventory = Array.isArray(prev) ? prev : [];
            const newInventory = [...currentInventory];
            rewardItems.forEach(reward => {
                const existingItem = newInventory.find(item =>
                    item.name === reward.name && item.type === reward.type
                );
                if (existingItem) {
                    existingItem.quantity += reward.quantity;
                } else {
                    newInventory.push({...reward});
                }
            });
            return newInventory;
        };
    }

    const handleUseFood = (food: Item) => {
        if (!food || food.quantity <= 0) {
            toast.error("Nincs elég élelem!");
            return;
        }

        if (playerStats.health >= playerStats.maxHealth) {
            toast.info("Életerőd már maximális!");
            return;
        }

        // Csökkentjük az élelem mennyiségét
        setInventory(prev => prev.map(item =>
            item.type === ItemType.food
                ? {...item, quantity: item.quantity - 1}
                : item
        ));

        // Növeljük az életerőt 4-gyel, de nem mehetünk maxHealth fölé
        setPlayerStats(prev => ({
            ...prev,
            health: Math.min(prev.health + food.healingValue, prev.maxHealth)
        }));

        toast.success("Élelem elfogyasztva! +" + food.healingValue + " Életerő");
    };

    const handleSelectWeapon = (weapon: Item | null) => {
        if (weapon === null) {
            setActiveWeapon(null);
            toast.info("Fegyver visszatéve");
            return;
        }

        setActiveWeapon(weapon);
        toast.success(`${weapon.name} kiválasztva! (+${weapon.damage} sebzés)`);
    };

    const handleUseWeapon = (weapon: Item) => {
        // Ha a fegyver nem újrahasználható, csökkentjük a mennyiségét
        if (!weapon.reusable) {
            setInventory(prev => prev.map(item =>
                item.name === weapon.name && item.type === weapon.type
                    ? {...item, quantity: Math.max(0, item.quantity - 1)}
                    : item
            ).filter(item => item.quantity > 0 || item.type === ItemType.gold || item.type === ItemType.food));

            // Ha elfogyott a fegyver, töröljük az aktív fegyvert
            const updatedWeapon = inventory.find(i => i.name === weapon.name && i.type === weapon.type);
            if (updatedWeapon && updatedWeapon.quantity <= 1) {
                setActiveWeapon(null);
            }
        }
    };

    useEffect(() => {
        if (!currentStory) return;

        // Add section rewards to inventory
        if (currentStory.reward_items && Array.isArray(currentStory.reward_items)) {
            const rewardItems = currentStory.reward_items;

            // 1. Alkalmazzuk a stat módosításokat
            rewardItems.forEach((reward: Item) => {
                if (reward.modifiers) {
                    const changes: string[] = [];

                    setPlayerStats(prev => {
                        const newStats = {...prev};

                        // Azonnali hatások
                        if (reward.modifiers.currentHealth) {
                            newStats.health = Math.max(0, Math.min(
                                prev.maxHealth,
                                prev.health + reward.modifiers.currentHealth
                            ));
                            changes.push(`${reward.modifiers.currentHealth > 0 ? '+' : ''}${reward.modifiers.currentHealth} élet`);
                        }
                        if (reward.modifiers.currentSkill) {
                            newStats.skill = Math.max(0, Math.min(
                                prev.maxSkill,
                                prev.skill + reward.modifiers.currentSkill
                            ));
                            changes.push(`${reward.modifiers.currentSkill > 0 ? '+' : ''}${reward.modifiers.currentSkill} ügyesség`);
                        }
                        if (reward.modifiers.currentLuck) {
                            newStats.luck = Math.max(0, Math.min(
                                prev.maxLuck,
                                prev.luck + reward.modifiers.currentLuck
                            ));
                            changes.push(`${reward.modifiers.currentLuck > 0 ? '+' : ''}${reward.modifiers.currentLuck} szerencse`);
                        }
                        if (reward.modifiers.currentHonor) {
                            newStats.honor = Math.max(0, Math.min(
                                prev.maxHonor,
                                prev.honor + reward.modifiers.currentHonor
                            ));
                            changes.push(`${reward.modifiers.currentHonor > 0 ? '+' : ''}${reward.modifiers.currentHonor} becsület`);
                        }

                        // Állandó bónuszok
                        if (reward.modifiers.maxHealth) {
                            newStats.maxHealth = prev.maxHealth + reward.modifiers.maxHealth;
                            changes.push(`Max: +${reward.modifiers.maxHealth} élet`);
                        }
                        if (reward.modifiers.maxSkill) {
                            newStats.maxSkill = prev.maxSkill + reward.modifiers.maxSkill;
                            changes.push(`Max: +${reward.modifiers.maxSkill} ügyesség`);
                        }
                        if (reward.modifiers.maxLuck) {
                            newStats.maxLuck = prev.maxLuck + reward.modifiers.maxLuck;
                            changes.push(`Max: +${reward.modifiers.maxLuck} szerencse`);
                        }
                        if (reward.modifiers.maxHonor) {
                            newStats.maxHonor = prev.maxHonor + reward.modifiers.maxHonor;
                            changes.push(`Max: +${reward.modifiers.maxHonor} becsület`);
                        }

                        return newStats;
                    });

                    if (changes.length > 0) {
                        toast.info(`Stat módosítás: ${changes.join(', ')}`);
                    }
                }
            });

            // 2. Hozzáadjuk az inventory-hoz (ha van név)
            const inventoryItems = rewardItems
                .filter((r: Item) => r.name && r.name.trim() !== '')
                .map((r: Item) => ({
                    name: r.name,
                    type: r.type,
                    quantity: r.quantity,
                    healingValue: r.healingValue,
                    damage: r.damage || 0,
                    weaponType: r.weaponType,
                    reusable: r.reusable,
                    modifiers: r.modifiers
                }));

            if (inventoryItems.length > 0) {
                setInventory(mergeInventory(inventoryItems));
                toast.success("Tárgyakat kaptál!");
            }
        }

        if (currentStory.enemies && currentStory.enemies.length > 0) {
            const combatInfo = currentStory.combat_info?.[0];

            setCombatStatus(CombatStatus.IN_PROGRESS);
            setMultipleCombat({
                enemies: currentStory.enemies,
                onDefeat: combatInfo?.on_defeat || 1
            });
        } else {
            setCombatStatus(CombatStatus.NO);
            setMultipleCombat(null);
        }
    }, [currentSection, currentStory]);

    // Game over check for health and honor
    useEffect(() => {
        if (!adventure || !playerStats || !characterCreated) return;

        // Health check - immediate game over
        if (playerStats.health <= 0 && adventure.death_section) {
            toast.error("Életerőd elfogyott!");
            setCurrentSection(adventure.death_section);
            return;
        }

        // Honor check - immediate game over
        if (playerStats.honor <= 0 && adventure.dishonor_section) {
            toast.error("Becsületed elveszett!");
            setCurrentSection(adventure.dishonor_section);
            return;
        }
    }, [playerStats, adventure, characterCreated]);

    // All functions
    const loadAdventure = async () => {
        try {
            setLoading(true);

            const {data: {user}} = await supabase.auth.getUser();
            let adminStatus = false;

            if (user) {
                const {data: roleData} = await supabase
                    .from("user_roles")
                    .select("role")
                    .eq("user_id", user.id)
                    .eq("role", "admin")
                    .maybeSingle();

                adminStatus = !!roleData;
            }

            let adventureQuery = supabase
                .from("adventures")
                .select("*")
                .eq("id", id);

            if (!adminStatus) {
                adventureQuery = adventureQuery.eq("published", true);
            }

            const {data: adventureData, error: adventureError} = await adventureQuery.maybeSingle();

            if (adventureError) throw adventureError;
            if (!adventureData) {
                setAdventure(null);
                setLoading(false);
                return;
            }

            setAdventure(adventureData);

            const {data: sectionsData, error: sectionsError} = await supabase
                .from("sections")
                .select(`
          *,
          choices(*),
          enemies(*),
          combat_info(*),
          reward_items:reward_items!section_id(*)
        `)
                .eq("adventure_id", id)
                .order("section_number");

            if (sectionsError) throw sectionsError;

            const sectionsMap: any = {};
            sectionsData?.forEach((section: any) => {
                sectionsMap[section.section_number] = section;
            });

            setSections(sectionsMap);

            // Helper function to reconstruct full inventory from saved minimal data
            const reconstructInventory = async (savedItems: SavedInventoryItem[]): Promise<Item[]> => {
                if (!savedItems || savedItems.length === 0) return [];

                // First, get all sections for this adventure
                const { data: sectionsData } = await supabase
                    .from("sections")
                    .select("id")
                    .eq("adventure_id", id);

                const sectionIds = sectionsData?.map(s => s.id) || [];

                // Then get all special skills for this adventure
                const { data: skillsData } = await supabase
                    .from("special_skills")
                    .select("id")
                    .eq("adventure_id", id);

                const skillIds = skillsData?.map(s => s.id) || [];

                // Now fetch reward_items for both sections and skills
                let query = supabase
                    .from("reward_items")
                    .select("name, type, weapon_type, damage, reusable, healing_value, modifiers");

                if (sectionIds.length > 0 && skillIds.length > 0) {
                    query = query.or(`section_id.in.(${sectionIds.join(',')}),special_skill_id.in.(${skillIds.join(',')})`);
                } else if (sectionIds.length > 0) {
                    query = query.in("section_id", sectionIds);
                } else if (skillIds.length > 0) {
                    query = query.in("special_skill_id", skillIds);
                }

                const { data: rewardItems } = await query;

                // Reconstruct full Item objects
                return savedItems.map(saved => {
                    const template = rewardItems?.find(
                        r => r.name === saved.name && r.type === saved.type
                    );

                    return {
                        name: saved.name,
                        type: saved.type,
                        quantity: saved.quantity,
                        weaponType: template?.weapon_type,
                        damage: template?.damage || 0,
                        reusable: template?.reusable,
                        healingValue: template?.healing_value,
                        modifiers: template?.modifiers
                    } as Item;
                });
            };

            // Load saved game if user is logged in
            if (user) {
                const saveId = searchParams.get('saveId');
                let saveQuery = supabase
                    .from("game_saves")
                    .select("*")
                    .eq("user_id", user.id)
                    .eq("adventure_id", id);

                if (saveId) {
                    // Load specific save by ID
                    saveQuery = saveQuery.eq("id", saveId);
                } else {
                    // Load most recent save
                    saveQuery = saveQuery.order('updated_at', {ascending: false}).limit(1);
                }

                const {data: saveData, error: saveError} = await saveQuery.maybeSingle();

                if (!saveError && saveData) {
                    // Store the save ID for future updates
                    setCurrentSaveId(saveData.id);

                    // Restore game state from save
                    setCurrentSection(saveData.current_section);
                    setPlayerStats({
                        health: saveData.health,
                        maxHealth: saveData.max_health || adventureData.starting_health,
                        skill: saveData.skill,
                        maxSkill: saveData.max_skill || saveData.skill,
                        luck: saveData.luck,
                        maxLuck: saveData.max_luck || adventureData.starting_luck,
                        honor: saveData.honor,
                        maxHonor: saveData.max_honor || saveData.honor
                    });
                    
                    // Reconstruct full inventory from saved minimal data
                    const inventoryData = saveData.inventory as unknown as SavedInventoryItem[];
                    const reconstructedInventory = await reconstructInventory(Array.isArray(inventoryData) ? inventoryData : []);
                    setInventory(reconstructedInventory);
                    setCharacterCreated(true);

                    // Restore martial art if exists - load from special_skills
                    if (saveData.selected_martial_art) {
                        const {data: skillData} = await supabase
                            .from("special_skills")
                            .select(`
                                *,
                                reward_items:reward_items!special_skill_id (*)
                            `)
                            .eq("adventure_id", id)
                            .eq("name", saveData.selected_martial_art)
                            .maybeSingle();

                        if (skillData) {
                            const martialArt: MartialArt = {
                                id: skillData.id,
                                name: skillData.name,
                                description: skillData.description,
                                skillBonus: skillData.skill_bonus,
                                luckBonus: skillData.luck_bonus,
                                healthBonus: skillData.health_bonus,
              items: (skillData.reward_items || []).map((item: any) => ({
                name: item.name,
                quantity: item.quantity,
                type: item.type,
                weaponType: item.weapon_type,
                damage: item.damage,
                reusable: item.reusable,
                healingValue: item.healing_value,
                modifiers: item.modifiers,
              })),
                            };
                            setSelectedMartialArt(martialArt);
                            setMartialArtSelected(true);
                        } else {
                            setMartialArtSelected(true);
                        }
                    } else {
                        // Check if adventure has special skills
                        const {count} = await supabase
                            .from("special_skills")
                            .select("*", {count: "exact", head: true})
                            .eq("adventure_id", id);

                        if (!count || count === 0) {
                            setMartialArtSelected(true);
                        }
                    }

                    toast.success("Játék betöltve!");
                }
            }

        } catch (error) {
            console.error("Error loading adventure:", error);
            setAdventure(null);
        } finally {
            setLoading(false);
        }
    };

    const handleChoice = (choice: Choice) => {
        if (choice.input_required) {
            const userInput = inputAnswers[choice.choice_id]?.trim().toLowerCase();
            const expectedInputs = choice.expected_input
                ?.split(',')
                .map((s: string) => s.trim().toLowerCase()) || [];

            if (!userInput || !expectedInputs.includes(userInput)) {
                toast.error("Helytelen válasz!");
                if (choice.next_section_on_failure) {
                    setCurrentSection(choice.next_section_on_failure);
                    setInputAnswers(prev => {
                        const newAnswers = {...prev};
                        delete newAnswers[choice.choice_id];
                        return newAnswers;
                    });
                }
                return;
            }
        }

        if (choice.required_item && !inventory.map(item => item.name).includes(choice.required_item)) {
            return;
        }

        if (choice.test_type) {
            const diceRoll = rollDices(2) + (choice.test_modifier || 0);
            let playerValue = 0;
            let success = false;

            switch (choice.test_type.toLowerCase()) {
                case 'ügyesség':
                    playerValue = playerStats.skill;
                    success = (playerValue) >= diceRoll;
                    break;
                case 'szerencse':
                    playerValue = playerStats.luck;
                    setPlayerStats(prev => ({...prev, luck: Math.max(0, prev.luck - 1)}));
                    success = (playerValue) >= diceRoll;
                    break;
                case 'kitartás':
                    playerValue = playerStats.health;
                    break;
            }


            if (success) {
                toast.success(`Sikeres ${choice.test_type} próba!`);
            } else {
                toast.error(`Sikertelen ${choice.test_type} próba!`);
                if (choice.next_section_on_failure) {
                    setCurrentSection(choice.next_section_on_failure);
                    return;
                }
            }
        }

        setCurrentSection(choice.next_section);

        setInputAnswers(prev => {
            const newAnswers = {...prev};
            delete newAnswers[choice.choice_id];
            return newAnswers;
        });


        // Auto-save after choice
        setTimeout(async () => {
            try {
                const {data: {user}} = await supabase.auth.getUser();
                if (!user) return;

                if (currentSaveId) {
                    await supabase
                        .from("game_saves")
                        .update({
                            current_section: choice.next_section,
                            health: playerStats.health,
                            max_health: playerStats.maxHealth,
                            skill: playerStats.skill,
                            max_skill: playerStats.maxSkill,
                            luck: playerStats.luck,
                            max_luck: playerStats.maxLuck,
                            honor: playerStats.honor,
                            max_honor: playerStats.maxHonor,
                            inventory: inventory.map(item => ({
                                name: item.name,
                                type: item.type,
                                quantity: item.quantity
                            })) as any,
                            selected_martial_art: selectedMartialArt?.name || null,
                        })
                        .eq('id', currentSaveId);
                }
            } catch (error) {
                console.error("Error auto-saving game:", error);
            }
        }, 100);
    };

    // All early returns after hooks
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-muted-foreground">Kaland betöltése...</p>
                </div>
            </div>
        );
    }

    if (!adventure) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Kaland nem található</h1>
                    <Button onClick={() => navigate("/kalandok")}>
                        Vissza a kalandokhoz
                    </Button>
                </div>
            </div>
        );
    }

    // Martial art selection is now handled in CharacterCreation component

    if (!currentStory) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Kaland befejezve!</h1>
                    <p className="mb-4">Gratulálunk a teljesítményhez!</p>
                    <div className="space-x-4">
                        <Button onClick={() => navigate("/kalandok")}>
                            Új kaland
                        </Button>
                        <Button variant="outline" onClick={() => {
                            setCurrentSection(1);
                            setCharacterCreated(false);
                            setMartialArtSelected(false);
                        }}>
                            Újrajátszás
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
            <Navbar/>

            <main className="flex-1 py-4 md:py-8 px-3 md:px-4">
                <div className="container mx-auto max-w-6xl">
                    <div className="grid lg:grid-cols-4 gap-4 md:gap-6">

                        {/* Character Panel - CharacterSheet komponens */}
                        <div className="lg:col-span-1 space-y-4 order-2 lg:order-1">
                            <CharacterSheet
                                playerStats={playerStats}
                                inventory={inventory}
                                selectedMartialArt={selectedMartialArt}
                                combatStatus={combatStatus}
                                onUseFood={handleUseFood}
                                onSelectWeapon={handleSelectWeapon}
                                activeWeapon={activeWeapon}
                            />
                        </div>

                        {/* Story Content */}
                        <div className="lg:col-span-3 order-1 lg:order-2">
                            <Card className="p-4 md:p-6 lg:p-8">
                                <div className="space-y-6">
                                    <div
                                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => navigate(`/kaland/${id}`)}
                                        >
                                            <ArrowLeft className="w-4 h-4"/>
                                            <span className="hidden sm:inline">Kilépés</span>
                                        </Button>
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-muted-foreground"/>
                                            <span className="text-sm text-muted-foreground">
                        {currentSection}. fejezet
                      </span>
                                        </div>
                                    </div>

                                    <div className="prose prose-gray dark:prose-invert max-w-none">
                                        {currentStory?.text?.split('\n').map((paragraph: string, index: number) => (
                                            <p key={index} className="mb-4 text-foreground leading-relaxed">
                                                {paragraph.trim()}
                                            </p>
                                        ))}
                                    </div>

                                    {/* Combat Section - Using MultipleCombat for all battles */}
                                    {(combatStatus == CombatStatus.IN_PROGRESS || combatStatus == CombatStatus.ESCAPE) && (
                                        <div className="pt-6 border-t">
                                            <MultipleCombat
                                                enemies={multipleCombat.enemies}
                                                playerStats={playerStats}
                                                inventory={inventory}
                                                martialArt={selectedMartialArt}
                                                onCombatStatusChange={(status) => {
                                                    setCombatStatus(status)
                                                }}
                                                onPlayerDamage={(damage) => {
                                                    setPlayerStats(prev => ({...prev, health: prev.health - damage}));
                                                }}
                                                onLuckChange={(change) => {
                                                    setPlayerStats(prev => ({
                                                        ...prev,
                                                        luck: Math.max(0, Math.min(prev.luck + change, prev.maxLuck))
                                                    }));
                                                }}
                                                onUseWeapon={handleUseWeapon}
                                                activeWeapon={activeWeapon}
                                                onNavigateToSection={(sectionNumber) => {
                                                    setCurrentSection(sectionNumber);
                                                    setCombatStatus(CombatStatus.NO);
                                                }}
                                            />
                                        </div>
                                    )}

                                    {/* Choices */}
                                    {(combatStatus == CombatStatus.NO || combatStatus == CombatStatus.WIN || combatStatus == CombatStatus.ESCAPE) && currentStory?.choices && currentStory.choices.length > 0 && (
                                        <div className="space-y-3 pt-6 border-t">
                                            <h3 className="font-semibold text-base md:text-lg">Mit teszel?</h3>
                                            {currentStory.choices
                                                .filter((choice) => {
                                                    return combatStatus == CombatStatus.ESCAPE ?
                                                        choice.show_during_combat as boolean :
                                                        true;
                                                })
                                                .map((choice: Choice, index: number) => {
                                                    const hasRequiredItem = !choice.required_item || inventory.map(item => item.name).includes(choice.required_item);
                                                    const meetsStatRequirement = checkStatRequirement(choice, playerStats);
                                                    const isEnabled = hasRequiredItem && meetsStatRequirement;

                                                    if (choice.input_required) {
                                                        return (
                                                            <div key={choice.choice_id}
                                                                 className="border rounded-lg p-4 space-y-3">
                                                                 <div className="flex items-start gap-2">
                                <span className="font-semibold text-primary shrink-0">
                                {String.fromCharCode(65 + index)}.
                                </span>
                                                                    <span className="flex-1 break-words whitespace-normal">{choice.text}</span>
                                                                </div>
                                                                <div className="flex gap-2">
                                                                    <Input
                                                                        placeholder="Írd be a válaszod..."
                                                                        value={inputAnswers[choice.choice_id] || ""}
                                                                        onChange={(e) => setInputAnswers(prev => ({
                                                                            ...prev,
                                                                            [choice.choice_id]: e.target.value
                                                                        }))}
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === 'Enter') {
                                                                                handleChoice(choice);
                                                                            }
                                                                        }}
                                                                        className="flex-1"
                                                                    />
                                                                    <Button
                                                                        onClick={() => handleChoice(choice)}
                                                                        disabled={!inputAnswers[choice.choice_id]?.trim()}
                                                                    >
                                                                        OK
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        );
                                                    }

                                                    return (
                                                        <Button
                                                            key={choice.choice_id}
                                                            variant={isEnabled ? "outline" : "ghost"}
                                                            className={`w-full text-left h-auto p-3 md:p-4 justify-start flex-col sm:flex-row items-start sm:items-center gap-2 ${
                                                                !isEnabled ? "opacity-50 cursor-not-allowed" : ""
                                                            }`}
                                                            onClick={() => handleChoice(choice)}
                                                            disabled={!isEnabled}
                                                        >
                                                            <div
                                                                className="flex items-start gap-2 sm:gap-3 flex-1 w-full">
                              <span className="font-semibold text-primary shrink-0">
                                {String.fromCharCode(65 + index)}.
                              </span>
                                                                <span className="break-words whitespace-normal">
                                {choice.text}
                                                                    {!hasRequiredItem && choice.required_item && (
                                                                        <span
                                                                            className="text-xs text-destructive block mt-1">
                                    Szükséges: {choice.required_item}
                                  </span>
                                                                    )}
                                                                    {!meetsStatRequirement && choice.stat_requirement_type && (
                                                                        <span
                                                                            className="text-xs text-destructive block mt-1">
                                    Szükséges: {formatStatRequirement(choice)}
                                  </span>
                                                                    )}
                              </span>
                                                            </div>
                                                            {choice.test_type && (
                                                                <Badge variant="secondary"
                                                                       className="self-start sm:self-center sm:ml-auto">
                                                                    {choice.test_type} próba
                                                                </Badge>
                                                            )}
                                                        </Button>
                                                    );
                                                })}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default GamePlay;

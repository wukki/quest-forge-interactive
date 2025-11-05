import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {supabase} from "@/integrations/supabase/client";
import {Button} from "@/components/ui/button";
import {Card, CardContent} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import {toast} from "sonner";
import {ArrowLeft, Edit, Loader2, Network, Pencil, Plus, Save, Trash2, Upload} from "lucide-react";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import {Dialog, DialogContent, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Checkbox} from "@/components/ui/checkbox";
import ItemsEditor from "@/components/ItemsEditor.tsx";
import {SectionFlowDiagram} from "@/components/SectionFlowDiagram";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import {ItemType} from "@/types/item-type.ts";

interface Section {
    id: string;
    section_number: number;
    text: string;
    section_type: 'default' | 'harc' | 'halál' | 'győzelem';
    reward_items: Item[];
    image_url?: string;
}

interface Enemy {
    id: string;
    section_id: string;
    name: string;
    skill: number;
    health: number;
    pre_combat_damage: number;
    escape_health?: number;
    requires_luck_test_on_hit?: boolean;
    luck_failure_section?: number;
}

interface Choice {
    id: string;
    section_id: string;
    choice_id: string;
    text: string;
    next_section: number;
    next_section_on_failure?: number;
    test_type?: string;
    required_item: string;
    required_gold: number;
    required_martial_art?: string;
    input_required?: boolean;
    luck_required?: boolean;
    expected_input?: string;
    show_during_combat?: boolean;
    health_threshold?: number;
    target_enemy_name?: string;
    stat_requirement_type?: 'health' | 'skill' | 'luck' | 'honor';
    stat_requirement_operator?: '>' | '<' | '>=' | '<=' | '==';
    stat_requirement_value?: number;
    test_modifier?: number;
}


const AdminSectionEditor = () => {
    const navigate = useNavigate();
    const {adventureId} = useParams();
    const [loading, setLoading] = useState(true);
    const [sections, setSections] = useState<Section[]>([]);
    const [adventureTitle, setAdventureTitle] = useState("");
    const [editingSection, setEditingSection] = useState<Section | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [sectionEnemies, setSectionEnemies] = useState<Enemy[]>([]);
    const [editingEnemy, setEditingEnemy] = useState<Enemy | null>(null);
    const [isEnemyDialogOpen, setIsEnemyDialogOpen] = useState(false);
    const [sectionChoices, setSectionChoices] = useState<Choice[]>([]);
    const [editingChoice, setEditingChoice] = useState<Choice | null>(null);
    const [isChoiceDialogOpen, setIsChoiceDialogOpen] = useState(false);
    const [sectionRewards, setSectionRewards] = useState<Item[]>([]);
    const [isFlowDiagramOpen, setIsFlowDiagramOpen] = useState(false);
    const [allChoices, setAllChoices] = useState<Choice[]>([]);
    const [martialArts, setMartialArts] = useState<MartialArt[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [uploadingImage, setUploadingImage] = useState(false);

    const getPaginationRange = (currentPage: number, totalPages: number): (number | 'ellipsis')[] => {
        const delta = 2;
        const range: (number | 'ellipsis')[] = [];

        if (totalPages <= 7) {
            return Array.from({length: totalPages}, (_, i) => i + 1);
        }

        range.push(1);

        if (currentPage > delta + 2) {
            range.push('ellipsis');
        }

        const start = Math.max(2, currentPage - delta);
        const end = Math.min(totalPages - 1, currentPage + delta);

        for (let i = start; i <= end; i++) {
            range.push(i);
        }

        if (currentPage < totalPages - delta - 1) {
            range.push('ellipsis');
        }

        range.push(totalPages);

        return range;
    };

    useEffect(() => {
        checkAuth();
        loadAdventure();
        loadSections();
        loadAllChoices();
    }, [adventureId]);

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
        const {data, error} = await supabase
            .from("adventures")
            .select("title, martial_arts")
            .eq("id", adventureId)
            .single();

        if (error) {
            toast.error("Hiba a kaland betöltésekor");
            navigate("/admin");
        } else {
            setAdventureTitle(data.title);
            setMartialArts(Array.isArray(data.martial_arts) ? (data.martial_arts as unknown as MartialArt[]) : []);
        }
    };

    const loadSections = async () => {
        const {data, error} = await supabase
            .from("sections")
            .select("*")
            .eq("adventure_id", adventureId)
            .order("section_number");

        if (error) {
            toast.error("Hiba a fejezetek betöltésekor");
            console.error(error);
        } else {
            setSections((data || []).map(s => ({
                id: s.id,
                section_number: s.section_number,
                text: s.text,
                section_type: (s.section_type as 'default' | 'harc' | 'halál' | 'győzelem') || 'default',
                reward_items: [],
                image_url: s.image_url || undefined
            })));
        }
        setLoading(false);
    };

    const handleNewSection = () => {
        const nextNumber = sections.length > 0
            ? Math.max(...sections.map(s => s.section_number)) + 1
            : 1;

        setEditingSection({
            id: "new",
            section_number: nextNumber,
            text: "",
            section_type: 'default',
            reward_items: [],
            image_url: undefined,
        });
        setSectionEnemies([]);
        setIsDialogOpen(true);
    };

    const handleEditSection = async (section: Section) => {
        setEditingSection(section);
        if (section.id !== "new") {
            await loadSectionEnemies(section.id);
            await loadSectionChoices(section.id);
            await loadSectionRewards(section.id);
        } else {
            setSectionEnemies([]);
            setSectionChoices([]);
            setSectionRewards([]);
        }
        setIsDialogOpen(true);
    };

    const loadSectionRewards = async (sectionId: string) => {
        try {
            const {data, error} = await supabase
                .from("reward_items")
                .select("*")
                .eq("section_id", sectionId);

            if (error) throw error;
            setSectionRewards((data || []).map(r => ({
                name: r.name,
                type: (r.type || ItemType.tool) as Item['type'],
                quantity: r.quantity || 1,
                weaponType: r.weapon_type as Item['weaponType'],
                damage: r.damage || undefined,
                reusable: r.reusable || undefined,
                modifiers: r.modifiers ? (typeof r.modifiers === 'string' ? JSON.parse(r.modifiers) : r.modifiers) : undefined
            })));
        } catch (error) {
            console.error("Error loading rewards:", error);
            toast.error("A módosítók betöltése sikertelen");
        }
    };

    const loadSectionEnemies = async (sectionId: string) => {
        try {
            const {data, error} = await supabase
                .from("enemies")
                .select("*")
                .eq("section_id", sectionId);

            if (error) throw error;
            setSectionEnemies(data || []);
        } catch (error) {
            console.error("Error loading enemies:", error);
            toast.error("Az ellenségek betöltése sikertelen");
        }
    };

    const loadSectionChoices = async (sectionId: string) => {
        try {
            const {data, error} = await supabase
                .from("choices")
                .select("*")
                .eq("section_id", sectionId);

            if (error) throw error;
            setSectionChoices((data || []).map(c => ({
                id: c.id,
                section_id: c.section_id,
                choice_id: c.choice_id,
                text: c.text,
                next_section: c.next_section,
                next_section_on_failure: c.next_section_on_failure,
                test_type: c.test_type || "",
                required_item: c.required_item || "",
                required_gold: c.required_gold || 0,
                required_martial_art: c.required_martial_art || "",
                input_required: c.input_required || false,
                expected_input: c.expected_input || "",
                show_during_combat: c.show_during_combat || false,
                stat_requirement_type: c.stat_requirement_type as Choice['stat_requirement_type'],
                stat_requirement_operator: c.stat_requirement_operator as Choice['stat_requirement_operator'],
                stat_requirement_value: c.stat_requirement_value,
                test_modifier: c.test_modifier || 0,
            })));
        } catch (error) {
            console.error("Error loading choices:", error);
            toast.error("A választások betöltése sikertelen");
        }
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!event.target.files || event.target.files.length === 0) return;
        if (!editingSection) return;

        const file = event.target.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        setUploadingImage(true);

        try {
            const {error: uploadError} = await supabase.storage
                .from('section-images')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const {data: {publicUrl}} = supabase.storage
                .from('section-images')
                .getPublicUrl(filePath);

            setEditingSection({
                ...editingSection,
                image_url: publicUrl
            });

            toast.success("Kép feltöltve!");
        } catch (error) {
            console.error('Error uploading image:', error);
            toast.error("Hiba a kép feltöltésekor");
        } finally {
            setUploadingImage(false);
        }
    };

    const handleRemoveImage = () => {
        if (!editingSection) return;
        setEditingSection({
            ...editingSection,
            image_url: undefined
        });
    };

    const handleSaveSection = async () => {
        if (!editingSection) return;

        if (!editingSection.text.trim()) {
            toast.error("Add meg a fejezet szövegét!");
            return;
        }

        setSaving(true);

        try {
            let savedSectionId = editingSection.id;

            // 1. Mentjük a fejezetet
            if (editingSection.id === "new") {
                const {data, error} = await supabase
                    .from("sections")
                    .insert([{
                        adventure_id: adventureId,
                        section_number: editingSection.section_number,
                        text: editingSection.text,
                        section_type: editingSection.section_type,
                        image_url: editingSection.image_url || null,
                    }])
                    .select()
                    .single();

                if (error) throw error;
                savedSectionId = data.id;
                toast.success("Fejezet létrehozva!");
            } else {
                const {error} = await supabase
                    .from("sections")
                    .update({
                        section_number: editingSection.section_number,
                        text: editingSection.text,
                        section_type: editingSection.section_type,
                        image_url: editingSection.image_url || null,
                    })
                    .eq("id", editingSection.id);

                if (error) throw error;
                toast.success("Fejezet frissítve!");
            }

            // 1a. Mentjük a módosítókat a külön táblába
            if (savedSectionId !== "new") {
                // Töröljük az összes meglévő jutalmat
                await supabase
                    .from("reward_items")
                    .delete()
                    .eq("section_id", savedSectionId);

                // Beszúrjuk az új módosítókat
                if (sectionRewards.length > 0) {
                    await supabase.from("reward_items").insert(
                        sectionRewards.map(r => ({
                            section_id: savedSectionId,
                            name: r.name,
                            quantity: r.quantity,
                            type: r.type,
                            weapon_type: r.weaponType || null,
                            damage: r.damage || null,
                            reusable: r.reusable || null,
                            modifiers: r.modifiers || null
                        }))
                    );
                }
            }

            // 2. Mentjük az ellenségeket
            if (savedSectionId !== "new") {
                // Betöltjük az eredeti ellenségeket
                const {data: originalEnemies} = await supabase
                    .from("enemies")
                    .select("id")
                    .eq("section_id", savedSectionId);

                const originalIds = (originalEnemies || []).map(e => e.id);
                const currentIds = sectionEnemies.filter(e => !e.id.startsWith("new_")).map(e => e.id);

                // Töröljük az eltávolított ellenségeket
                const toDelete = originalIds.filter(id => !currentIds.includes(id));
                if (toDelete.length > 0) {
                    await supabase.from("enemies").delete().in("id", toDelete);
                }

                // Beszúrjuk az új ellenségeket
                const toInsert = sectionEnemies.filter(e => e.id.startsWith("new_"));
                if (toInsert.length > 0) {
                    await supabase.from("enemies").insert(
                        toInsert.map(e => ({
                            section_id: savedSectionId,
                            name: e.name,
                            skill: e.skill,
                            health: e.health,
                            escape_health: e.escape_health,
                            requires_luck_test_on_hit: e.requires_luck_test_on_hit || false,
                            luck_failure_section: e.luck_failure_section || null
                        }))
                    );
                }

                // Frissítjük a módosított ellenségeket
                const toUpdate = sectionEnemies.filter(e => !e.id.startsWith("new_"));
                for (const enemy of toUpdate) {
                    await supabase
                        .from("enemies")
                        .update({
                            name: enemy.name,
                            skill: enemy.skill,
                            health: enemy.health,
                            escape_health: enemy.escape_health,
                            requires_luck_test_on_hit: enemy.requires_luck_test_on_hit || false,
                            luck_failure_section: enemy.luck_failure_section || null
                        })
                        .eq("id", enemy.id);
                }
            }

            // 3. Mentjük a választásokat
            if (savedSectionId !== "new") {
                const {data: originalChoices} = await supabase
                    .from("choices")
                    .select("id")
                    .eq("section_id", savedSectionId);

                const originalChoiceIds = (originalChoices || []).map(c => c.id);
                const currentChoiceIds = sectionChoices.filter(c => !c.id.startsWith("new_")).map(c => c.id);

                const toDeleteChoices = originalChoiceIds.filter(id => !currentChoiceIds.includes(id));
                if (toDeleteChoices.length > 0) {
                    await supabase.from("choices").delete().in("id", toDeleteChoices);
                }

                const toInsertChoices = sectionChoices.filter(c => c.id.startsWith("new_"));
                if (toInsertChoices.length > 0) {
                    await supabase.from("choices").insert(
                        toInsertChoices.map(c => ({
                            section_id: savedSectionId,
                            choice_id: c.choice_id,
                            text: c.text,
                            next_section: c.next_section,
                            next_section_on_failure: c.next_section_on_failure || null,
                            test_type: c.test_type || null,
                            required_item: c.required_item || null,
                            required_gold: c.required_gold || null,
                            required_martial_art: c.required_martial_art || null,
                            input_required: c.input_required || false,
                            expected_input: c.expected_input || null,
                            show_during_combat: c.show_during_combat || false,
                            stat_requirement_type: c.stat_requirement_type || null,
                            stat_requirement_operator: c.stat_requirement_operator || null,
                            stat_requirement_value: c.stat_requirement_value || null,
                        }))
                    );
                }

                const toUpdateChoices = sectionChoices.filter(c => !c.id.startsWith("new_"));
                for (const choice of toUpdateChoices) {
                    await supabase
                        .from("choices")
                        .update({
                            choice_id: choice.choice_id,
                            text: choice.text,
                            next_section: choice.next_section,
                            next_section_on_failure: choice.next_section_on_failure || null,
                            test_type: choice.test_type || null,
                            required_item: choice.required_item || null,
                            required_gold: choice.required_gold || null,
                            required_martial_art: choice.required_martial_art || null,
                            input_required: choice.input_required || false,
                            expected_input: choice.expected_input || null,
                            show_during_combat: choice.show_during_combat || false,
                            stat_requirement_type: choice.stat_requirement_type || null,
                            stat_requirement_operator: choice.stat_requirement_operator || null,
                            stat_requirement_value: choice.stat_requirement_value || null,
                            test_modifier: choice.test_modifier || 0,
                        })
                        .eq("id", choice.id);
                }
            }

            setIsDialogOpen(false);
            setEditingSection(null);
            setSectionEnemies([]);
            setSectionChoices([]);
            setSectionRewards([]);
            await loadSections();
        } catch (error) {
            console.error("Error saving section:", error);
            toast.error("Hiba a mentés során");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteSection = async (id: string) => {
        if (!confirm("Biztosan törölni szeretnéd ezt a fejezetet?")) return;

        try {
            const {error} = await supabase
                .from("sections")
                .delete()
                .eq("id", id);

            if (error) throw error;
            toast.success("Fejezet törölve!");
            await loadSections();
        } catch (error) {
            console.error("Error deleting section:", error);
            toast.error("Hiba a törlés során");
        }
    };

    const handleAddEnemyToSection = () => {
        setEditingEnemy({
            id: `new_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            section_id: editingSection?.id || "",
            name: "",
            skill: 6,
            health: 10,
            pre_combat_damage: 0,
        });
        setIsEnemyDialogOpen(true);
    };

    const handleEditEnemyInSection = (enemy: Enemy) => {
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

    const handleAddChoiceToSection = () => {
        const uniqueId = `new_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        setEditingChoice({
            id: uniqueId,
            section_id: editingSection?.id || "",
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

    const loadAllChoices = async () => {
        try {
            // Csak a section_id-hez tartozó összes választást töltjük be
            const {data: sectionsData} = await supabase
                .from("sections")
                .select("id, section_number")
                .eq("adventure_id", adventureId);

            if (sectionsData) {
                const sectionIds = sectionsData.map(s => s.id);
                const {data: choicesData} = await supabase
                    .from("choices")
                    .select("*")
                    .in("section_id", sectionIds);

                if (choicesData) {
                    setAllChoices(choicesData.map(c => ({
                        id: c.id,
                        section_id: c.section_id,
                        choice_id: c.choice_id,
                        text: c.text,
                        next_section: c.next_section,
                        next_section_on_failure: c.next_section_on_failure,
                        test_type: c.test_type || "",
                        required_item: c.required_item || "",
                        required_gold: c.required_gold || 0,
                        required_martial_art: c.required_martial_art || "",
                        input_required: c.input_required || false,
                        expected_input: c.expected_input || "",
                        show_during_combat: c.show_during_combat || false,
                    })));
                }
            }
        } catch (error) {
            console.error("Error loading all choices:", error);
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
                <div className="container mx-auto max-w-6xl">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <Button variant="outline" size="sm"
                                    onClick={() => navigate(`/admin/kaland/${adventureId}`)}>
                                <ArrowLeft className="w-4 h-4"/>
                            </Button>
                            <div>
                                <h1 className="text-4xl font-bold">Fejezetek</h1>
                                <p className="text-muted-foreground">{adventureTitle}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsFlowDiagramOpen(true)}>
                                <Network className="w-4 h-4 mr-2"/>
                                Gráf megjelenítése
                            </Button>
                            <Button onClick={handleNewSection}>
                                <Plus className="w-4 h-4 mr-2"/>
                                Új fejezet
                            </Button>
                        </div>
                    </div>

                    {sections.length > 0 && (
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Label htmlFor="items-per-page">Megjelenítés:</Label>
                                <Select
                                    value={itemsPerPage.toString()}
                                    onValueChange={(value) => {
                                        setItemsPerPage(Number(value));
                                        setCurrentPage(1);
                                    }}
                                >
                                    <SelectTrigger id="items-per-page" className="w-[75px]">
                                        <SelectValue/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="10">10</SelectItem>
                                        <SelectItem value="25">25</SelectItem>
                                        <SelectItem value="50">50</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Pagination className="max-w-md mx-auto">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentPage(prev => Math.max(1, prev - 1));
                                            }}
                                            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                    {getPaginationRange(currentPage, Math.ceil(sections.length / itemsPerPage)).map((page, index) => (
                                        page === 'ellipsis' ? (
                                            <PaginationItem key={`ellipsis-${index}`}>
                                                <PaginationEllipsis/>
                                            </PaginationItem>
                                        ) : (
                                            <PaginationItem key={page}>
                                                <PaginationLink
                                                    href="#"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        setCurrentPage(page as number);
                                                    }}
                                                    isActive={currentPage === page}
                                                >
                                                    {(page - 1) * itemsPerPage + 1}
                                                </PaginationLink>
                                            </PaginationItem>
                                        )
                                    ))}
                                    <PaginationItem>
                                        <PaginationNext
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentPage(prev => Math.min(Math.ceil(sections.length / itemsPerPage), prev + 1));
                                            }}
                                            className={currentPage === Math.ceil(sections.length / itemsPerPage) ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                            <div className="text-sm text-muted-foreground">
                                Összesen: {sections.length} fejezet
                            </div>
                        </div>
                    )}

                    <div className="grid gap-4">
                        {sections.length === 0 ? (
                            <Card className="p-8 text-center">
                                <p className="text-muted-foreground">Még nincsenek fejezetek. Hozd létre az elsőt!</p>
                            </Card>
                        ) : (
                            sections
                                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                                .map((section) => (
                                    <Card key={section.id} className="p-6">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="font-bold text-lg">#{section.section_number}</span>
                                                </div>
                                                <p className="text-muted-foreground line-clamp-3">{section.text}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleEditSection(section)}
                                                >
                                                    <Edit className="w-4 h-4"/>
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDeleteSection(section.id)}
                                                >
                                                    <Trash2 className="w-4 h-4"/>
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))
                        )}
                    </div>

                    {sections.length > 0 && (
                        <div className="flex items-center justify-between mt-4">
                            <div className="flex items-center gap-2">
                                <Label htmlFor="items-per-page">Megjelenítés:</Label>
                                <Select
                                    value={itemsPerPage.toString()}
                                    onValueChange={(value) => {
                                        setItemsPerPage(Number(value));
                                        setCurrentPage(1);
                                    }}
                                >
                                    <SelectTrigger id="items-per-page" className="w-[75px]">
                                        <SelectValue/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="10">10</SelectItem>
                                        <SelectItem value="25">25</SelectItem>
                                        <SelectItem value="50">50</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Pagination className="max-w-md mx-auto">
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentPage(prev => Math.max(1, prev - 1));
                                            }}
                                            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                    {getPaginationRange(currentPage, Math.ceil(sections.length / itemsPerPage)).map((page, index) => (
                                        page === 'ellipsis' ? (
                                            <PaginationItem key={`ellipsis-${index}`}>
                                                <PaginationEllipsis/>
                                            </PaginationItem>
                                        ) : (
                                            <PaginationItem key={page}>
                                                <PaginationLink
                                                    href="#"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        setCurrentPage(page as number);
                                                    }}
                                                    isActive={currentPage === page}
                                                >
                                                    {(page - 1) * itemsPerPage + 1}
                                                </PaginationLink>
                                            </PaginationItem>
                                        )
                                    ))}
                                    <PaginationItem>
                                        <PaginationNext
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setCurrentPage(prev => Math.min(Math.ceil(sections.length / itemsPerPage), prev + 1));
                                            }}
                                            className={currentPage === Math.ceil(sections.length / itemsPerPage) ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                            <div className="text-sm text-muted-foreground">
                                Összesen: {sections.length} fejezet
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Fejezet szerkesztő Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingSection?.id === "new" ? "Új fejezet" : "Fejezet szerkesztése"}
                        </DialogTitle>
                    </DialogHeader>

                    {editingSection && (
                        <Tabs defaultValue="section" className="w-full">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="section">Fejezet adatai</TabsTrigger>
                                <TabsTrigger value="enemies">Ellenségek</TabsTrigger>
                                <TabsTrigger value="choices">Választások</TabsTrigger>
                                <TabsTrigger value="rewards">Módosítók</TabsTrigger>
                            </TabsList>

                            <TabsContent value="section" className="space-y-4 mt-4">
                                <div>
                                    <Label htmlFor="section_number">Fejezet száma</Label>
                                    <Input
                                        id="section_number"
                                        type="number"
                                        value={editingSection.section_number}
                                        onChange={(e) => setEditingSection({
                                            ...editingSection,
                                            section_number: parseInt(e.target.value) || 1
                                        })}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="section_type">Fejezet típusa</Label>
                                    <Select
                                        value={editingSection.section_type}
                                        onValueChange={(value) => setEditingSection({
                                            ...editingSection,
                                            section_type: value as 'default' | 'harc' | 'halál' | 'győzelem'
                                        })}
                                    >
                                        <SelectTrigger id="section_type">
                                            <SelectValue/>
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="default">Alapértelmezett</SelectItem>
                                            <SelectItem value="harc">Harc</SelectItem>
                                            <SelectItem value="halál">Halál</SelectItem>
                                            <SelectItem value="győzelem">Győzelem</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label htmlFor="text">Szöveg</Label>
                                    <Textarea
                                        id="text"
                                        value={editingSection.text}
                                        onChange={(e) => setEditingSection({
                                            ...editingSection,
                                            text: e.target.value
                                        })}
                                        placeholder="Fejezet szövege..."
                                        rows={10}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="section_image">Fejezet képe</Label>
                                    {editingSection.image_url ? (
                                        <div className="space-y-2">
                                            <div
                                                className="relative w-full aspect-video rounded-lg overflow-hidden border">
                                                <img
                                                    src={editingSection.image_url}
                                                    alt="Fejezet kép"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleRemoveImage}
                                                className="w-full"
                                            >
                                                <Trash2 className="h-4 w-4 mr-2"/>
                                                Kép eltávolítása
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-center w-full">
                                                <label
                                                    htmlFor="section_image"
                                                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
                                                >
                                                    <div
                                                        className="flex flex-col items-center justify-center pt-5 pb-6">
                                                        {uploadingImage ? (
                                                            <Loader2
                                                                className="h-8 w-8 animate-spin text-muted-foreground"/>
                                                        ) : (
                                                            <>
                                                                <Upload className="h-8 w-8 mb-2 text-muted-foreground"/>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Kattints a kép feltöltéséhez
                                                                </p>
                                                            </>
                                                        )}
                                                    </div>
                                                    <input
                                                        id="section_image"
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={handleImageUpload}
                                                        disabled={uploadingImage}
                                                    />
                                                </label>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="enemies" className="space-y-4 mt-4">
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
                            </TabsContent>

                            <TabsContent value="choices" className="space-y-4 mt-4">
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
                            </TabsContent>

                            <TabsContent value="rewards" className="space-y-4 mt-4">
                                <ItemsEditor
                                    items={sectionRewards}
                                    setItems={(sectionRewards: Item[]): void => {
                                        setSectionRewards(sectionRewards);
                                    }}/>
                            </TabsContent>
                        </Tabs>
                    )}

                    <div className="flex justify-end gap-2 mt-4">
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                            Mégse
                        </Button>
                        <Button onClick={handleSaveSection} disabled={saving}>
                            {saving ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2"/>
                            ) : (
                                <Save className="w-4 h-4 mr-2"/>
                            )}
                            Mentés
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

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

            {/* Gráf megjelenítő Dialog */}
            <SectionFlowDiagram
                open={isFlowDiagramOpen}
                onOpenChange={setIsFlowDiagramOpen}
                sections={sections}
                choices={allChoices}
            />
        </div>
    );
};

export default AdminSectionEditor;

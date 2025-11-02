import {BookOpen, Skull, Swords, Users} from "lucide-react";
import {Card} from "@/components/ui/card.tsx";
import * as React from "react";
import {useEffect, useState} from "react";
import {supabase} from "@/integrations/supabase/client.ts";

interface AdventureStatisticsProps {
    id: string
}

const AdventureStatistics = ({id}: AdventureStatisticsProps) => {
    const [stats, setStats] = useState({
        totalSections: 0,
        totalEnemies: 0,
        totalChoices: 0,
        deathSection: 0,
        deathSectionPercentage: 0,
        fightSection:0,
        fightSectionPercentage:0,
        relativeDifficultyLevel:0
    });

    const loadStats = async () => {

        try {
            // Count sections
            const {count: sectionsCount} = await supabase
                .from("sections")
                .select("*", {count: "exact", head: true})
                .eq("adventure_id", id);

            // Count death sections
            const {count: deathCount} = await supabase
                .from("sections")
                .select("*", {count: "exact", head: true})
                .eq("adventure_id", id)
                .eq("section_type", "halál");

            // Count fight sections
            const {count: fightCount} = await supabase
                .from("sections")
                .select("*", {count: "exact", head: true})
                .eq("adventure_id", id)
                .eq("section_type", "harc");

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

            const totalSections = sectionsCount || 0;
            const deathSections = deathCount || 0;
            const fightSections = fightCount || 0;

            setStats({
                totalSections,
                totalEnemies: enemiesCount || 0,
                totalChoices: choicesCount || 0,
                deathSection: deathSections,
                deathSectionPercentage: totalSections > 0 ? Math.round((deathSections / totalSections) * 100) : 0,
                fightSection: fightSections,
                fightSectionPercentage: totalSections > 0 ? Math.round((fightSections / totalSections) * 100) : 0,
                relativeDifficultyLevel: 0,
            });
        } catch (error) {
            console.error("Error loading stats:", error);
        }
    };

    useEffect(() => {
        loadStats();
    })

    return (
        <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Kaland statisztikák</h2>
            <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                    <BookOpen className="w-8 h-8 mx-auto mb-2 text-primary"/>
                    <div className="text-2xl font-bold">{stats.totalSections}</div>
                    <div className="text-sm text-muted-foreground">Fejezet</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                    <Skull className="w-8 h-8 mx-auto mb-2 text-slate-600"/>
                    <div className="text-2xl font-bold">{stats.deathSection}</div>
                    <div className="text-sm text-muted-foreground">Halál Fejezet</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                    <Skull className="w-8 h-8 mx-auto mb-2 text-amber-900"/>
                    <div className="text-2xl font-bold">{stats.deathSectionPercentage}</div>
                    <div className="text-sm text-muted-foreground">Halál Fejezet %</div>
                </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                    <Users className="w-8 h-8 mx-auto mb-2 text-pretty"/>
                    <div className="text-2xl font-bold">{stats.totalEnemies}</div>
                    <div className="text-sm text-muted-foreground">Ellenfél</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                    <Swords className="w-8 h-8 mx-auto mb-2 text-slate-600"/>
                    <div className="text-2xl font-bold">{stats.fightSection}</div>
                    <div className="text-sm text-muted-foreground">Harci Fejezet</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                    <Swords className="w-8 h-8 mx-auto mb-2 text-amber-900"/>
                    <div className="text-2xl font-bold">{stats.fightSectionPercentage}</div>
                    <div className="text-sm text-muted-foreground">Harci Fejezet %</div>
                </div>
            </div>
        </Card>);
};

export default AdventureStatistics;

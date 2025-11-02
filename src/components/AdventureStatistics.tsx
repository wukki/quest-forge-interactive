import {BookOpen, SignpostBig, Skull, Swords, Users} from "lucide-react";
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
        fightSection: 0,
        fightSectionPercentage: 0,
        relativeDifficultyLevel: 0,
        difficultyLevel: 0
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
            const deathSectionPercentage = totalSections > 0 ? Math.round((deathSections / totalSections) * 100) : 0;
            const fightSectionPercentage = totalSections > 0 ? Math.round((fightSections / totalSections) * 100) : 0;
            const relativeDifficultyLevel = (deathSectionPercentage + fightSectionPercentage) / 2;
            const difficultyLevel = 5*(relativeDifficultyLevel / 100);

            setStats({
                totalSections,
                totalEnemies: enemiesCount || 0,
                totalChoices: choicesCount || 0,
                deathSection: deathSections,
                deathSectionPercentage: deathSectionPercentage,
                fightSection: fightSections,
                fightSectionPercentage: fightSectionPercentage,
                relativeDifficultyLevel: relativeDifficultyLevel,
                difficultyLevel: difficultyLevel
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
                    <SignpostBig className="w-8 h-8 mx-auto mb-2 text-amber-900"/>
                    <div className="text-2xl font-bold">{stats.totalChoices}</div>
                    <div className="text-sm text-muted-foreground">Döntés</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                    <Swords className="w-8 h-8 mx-auto mb-2 text-slate-600"/>
                    <div className="text-2xl font-bold">{stats.totalEnemies}</div>
                    <div className="text-sm text-muted-foreground">Ellenfél</div>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-2 mt-4">
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <BookOpen className="w-8 h-8 text-primary"/>
                    <div className="font-bold">Fejezet:</div>
                    <div>{stats.totalSections}</div>
                </div>
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <Users className="w-8 h-8 text-pretty"/>
                    <div className="font-bold">Ellenfél:</div>
                    <div>{stats.totalEnemies}</div>
                </div>
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <Skull className="w-8 h-8 text-slate-600"/>
                    <div className="font-bold">Halál Fejezet:</div>
                    <div>{stats.deathSection}</div>
                </div>
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <Skull className="w-8 h-8 text-amber-900"/>
                    <div className="font-bold">Halál Fejezet %:</div>
                    <div>{stats.deathSectionPercentage}</div>
                </div>
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <Swords className="w-8 h-8 text-slate-600"/>
                    <div className="font-bold">Harci Fejezet:</div>
                    <div>{stats.fightSection}</div>
                </div>
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <Swords className="w-8 h-8 text-amber-900"/>
                    <div className="font-bold">Harci Fejezet %:</div>
                    <div>{stats.fightSectionPercentage}</div>
                </div>
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <Skull className="w-8 h-8 text-pretty"/>
                    <div className="font-bold">Relatív Nehézség %:</div>
                    <div>{stats.relativeDifficultyLevel}</div>
                </div>
                <div className="flex justify-start gap-1 p-4 rounded-lg bg-muted/50">
                    <Skull className="w-8 h-8 text-pretty"/>
                    <div className="font-bold">Nehézség :</div>
                    <div>{stats.difficultyLevel}</div>
                </div>
            </div>
        </Card>);
};

export default AdventureStatistics;

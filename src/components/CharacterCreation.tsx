import {useState} from "react";
import {Button} from "@/components/ui/button";
import {Card} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Dices, Heart, Shield} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StatInfo from "@/components/StatInfo.tsx";

interface CharacterCreationProps {
    martialArts?: MartialArt[];
    startingInventory?: InventoryItem[];
    startingSkills?: {
        skill: number | null;
        health: number | null;
        luck: number | null;
    };
    onComplete: (
        stats: { health: number; maxHealth: number; skill: number; luck: number; maxLuck: number },
        selectedMartialArt?: MartialArt,
        inventory?: InventoryItem[]
    ) => void;
}

const CharacterCreation = ({
                               martialArts = [],
                               startingInventory = [],
                               startingSkills,
                               onComplete
                           }: CharacterCreationProps) => {
    const [stats, setStats] = useState<{
        skill: number | null;
        health: number | null;
        luck: number | null;
    }>({
        skill: null,
        health: null,
        luck: null,
    });

    const [rolling, setRolling] = useState<{
        skill: boolean;
        health: boolean;
        luck: boolean;
    }>({
        skill: false,
        health: false,
        luck: false,
    });

    const [showMartialArts, setShowMartialArts] = useState(false);
    const [selectedMartialArt, setSelectedMartialArt] = useState<MartialArt | undefined>();

    const rollDice = (count: number): number => {
        let total = 0;
        for (let i = 0; i < count; i++) {
            total += Math.floor(Math.random() * 6) + 1;
        }
        return total;
    };

    const animateRoll = (
        statName: "skill" | "health" | "luck",
        diceCount: number,
        bonus: number
    ) => {
        setRolling((prev) => ({...prev, [statName]: true}));

        let count = 0;
        const interval = setInterval(() => {
            const tempValue = rollDice(diceCount) + bonus;
            setStats((prev) => ({...prev, [statName]: tempValue}));
            count++;

            if (count > 10) {
                clearInterval(interval);
                const finalValue = rollDice(diceCount) + bonus;
                setStats((prev) => ({...prev, [statName]: finalValue}));
                setRolling((prev) => ({...prev, [statName]: false}));
            }
        }, 100);
    };

    const rollSkill = () => animateRoll("skill", 1, startingSkills.skill);
    const rollHealth = () => animateRoll("health", 2, startingSkills.health);
    const rollLuck = () => animateRoll("luck", 1, startingSkills.luck);

    const handleStart = () => {
        if (!stats.skill || !stats.health || !stats.luck) return;

        // Ha van martial arts és még nem választott, mutassuk azt
        if (martialArts.length > 0 && !selectedMartialArt) {
            setShowMartialArts(true);
            return;
        }

        // Különben fejezzük be a karakteralkotást - csak starting inventory
        onComplete(
            {
                skill: stats.skill,
                health: stats.health,
                maxHealth: stats.health,
                luck: stats.luck,
                maxLuck: stats.luck,
            },
            selectedMartialArt,
            startingInventory
        );
    };

    const handleMartialArtSelect = (art: MartialArt) => {
        setSelectedMartialArt(art);

        if (!stats.skill || !stats.health || !stats.luck) return;

        // Combine starting inventory with martial art items
        const combinedInventory = [...startingInventory];
        if (art.items && art.items.length > 0) {
            combinedInventory.push(...art.items);
        }

        onComplete(
            {
                skill: stats.skill,
                health: stats.health,
                maxHealth: stats.health,
                luck: stats.luck,
                maxLuck: stats.luck,
            },
            art,
            combinedInventory
        );
    };

    const allStatsRolled = stats.skill !== null && stats.health !== null && stats.luck !== null;

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
            <Navbar/>
            <div className="flex-1 flex items-center justify-center p-4">
                <Card className="max-w-2xl w-full p-8 space-y-6">
                    {!showMartialArts ? (
                        <>
                            <div className="text-center space-y-2">
                                <h1 className="text-3xl font-bold">Karakteralkotás</h1>
                                <p className="text-muted-foreground">
                                    Dobj a kockákkal a karakter tulajdonságainak meghatározásához
                                </p>
                            </div>

                            <div className="space-y-6">
                                {/* Ügyesség */}
                                <div className="space-y-3">
                                    <StatInfo title={"ÜGYESSÉG"}/>
                                    <p className="text-sm text-muted-foreground">
                                        Dobj az egyik kockával. Adj {startingSkills.skill}-t a dobott számhoz.
                                    </p>
                                    <div className="flex items-center gap-4">
                                        <Button
                                            variant="outline"
                                            onClick={rollSkill}
                                            disabled={rolling.skill}
                                            className="flex-1"
                                        >
                                            <Dices className="w-4 h-4 mr-2"/>
                                            {rolling.skill ? "Dobás..." : "1D6 + " + startingSkills.skill}
                                        </Button>
                                        {stats.skill !== null && (
                                            <div className="text-3xl font-bold text-primary w-20 text-center">
                                                {stats.skill}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Életerő */}
                                <div className="space-y-3">
                                    <StatInfo title={"ÉLETERŐ"}/>
                                    <p className="text-sm text-muted-foreground">
                                        Dobj mindkét kockával, és az eredményhez adjál {startingSkills.health}-t.
                                    </p>
                                    <div className="flex items-center gap-4">
                                        <Button
                                            variant="outline"
                                            onClick={rollHealth}
                                            disabled={rolling.health}
                                            className="flex-1"
                                        >
                                            <Dices className="w-4 h-4 mr-2"/>
                                            {rolling.health ? "Dobás..." : "2D6 + " + startingSkills.health}
                                        </Button>
                                        {stats.health !== null && (
                                            <div className="text-3xl font-bold text-primary w-20 text-center">
                                                {stats.health}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Szerencse */}
                                <div className="space-y-3">
                                    <StatInfo title={"SZERENCSE"}/>
                                    <p className="text-sm text-muted-foreground">
                                        Egy kockával dobj, és {startingSkills.luck}-t adj az eredményhez.
                                    </p>
                                    <div className="flex items-center gap-4">
                                        <Button
                                            variant="outline"
                                            onClick={rollLuck}
                                            disabled={rolling.luck}
                                            className="flex-1"
                                        >
                                            <Dices className="w-4 h-4 mr-2"/>
                                            {rolling.luck ? "Dobás..." : "1D6 + " + startingSkills.luck}
                                        </Button>
                                        {stats.luck !== null && (
                                            <div className="text-3xl font-bold text-primary w-20 text-center">
                                                {stats.luck}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="border-t pt-6 space-y-4">
                                <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
                                    <p className="font-semibold">Fontos tudnivalók:</p>
                                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                        <li>Az ÜGYESSÉG mutatja kardvívó tudásodat és harckészségedet</li>
                                        <li>Az ÉLETERŐ jelzi kondíciódat, akaratod és eltökéltségedet</li>
                                        <li>A SZERENCSE mutatja, mennyire vagy szerencsés</li>
                                        <li>A pontjaid folyamatosan változhatnak a kaland során</li>
                                        <li>Soha nem léphetik túl a kezdeti értéket</li>
                                    </ul>
                                </div>

                                <Button
                                    variant="hero"
                                    size="xl"
                                    onClick={handleStart}
                                    disabled={!allStatsRolled}
                                    className="w-full"
                                >
                                    {martialArts.length > 0 ? "Tovább a képesség választáshoz" : "Kaland kezdése"}
                                </Button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="text-center space-y-2">
                                <h1 className="text-3xl font-bold">Válassz Harci Tudományt</h1>
                                <p className="text-muted-foreground">
                                    Mint szamuráj, egy különleges harci tudományban vagy jártas.
                                    Válaszd ki, melyik művészethez értesz legjobban!
                                </p>
                            </div>

                            <div className="grid gap-4">
                                {martialArts.map((art, index) => (
                                    <Card
                                        key={index}
                                        className="p-6 hover:border-primary transition-colors"
                                    >
                                        <div className="space-y-4">
                                            <div>
                                                <h3 className="font-bold text-lg mb-2">{art.name}</h3>
                                                <p className="text-sm text-muted-foreground leading-relaxed">
                                                    {art.description}
                                                </p>
                                            </div>

                                            {((art.skillBonus && art.skillBonus > 0) ||
                                                (art.luckBonus && art.luckBonus > 0) ||
                                                (art.healthBonus && art.healthBonus > 0) ||
                                                (art.items && art.items.length > 0)) && (
                                                <div className="space-y-2">
                                                    {(art.skillBonus && art.skillBonus > 0) ||
                                                    (art.luckBonus && art.luckBonus > 0) ||
                                                    (art.healthBonus && art.healthBonus > 0) ? (
                                                        <div className="flex flex-wrap gap-2">
                                                            {art.skillBonus && art.skillBonus > 0 && (
                                                                <Badge variant="secondary">
                                                                    Ügyesség: +{art.skillBonus}
                                                                </Badge>
                                                            )}
                                                            {art.luckBonus && art.luckBonus > 0 && (
                                                                <Badge variant="secondary">
                                                                    Szerencse: +{art.luckBonus}
                                                                </Badge>
                                                            )}
                                                            {art.healthBonus && art.healthBonus > 0 && (
                                                                <Badge variant="secondary">
                                                                    Életerő: +{art.healthBonus}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    ) : null}
                                                    {art.items && art.items.length > 0 && (
                                                        <div className="space-y-1">
                                                            {art.items.map((item, idx) => (
                                                                <div key={idx} className="text-sm">
                                                                    {item.quantity} x {item.name}
                                                                    {item.type === 'weapon' && item.modifiers?.damage !== undefined && (
                                                                        <span
                                                                            className="text-muted-foreground"> (S: {item.modifiers.damage})</span>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            <Button
                                                variant="destructive"
                                                size="lg"
                                                className="w-full"
                                                onClick={() => handleMartialArtSelect(art)}
                                            >
                                                Választ
                                            </Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </>
                    )}
                </Card>
            </div>
            <Footer/>
        </div>
    );
};

export default CharacterCreation;

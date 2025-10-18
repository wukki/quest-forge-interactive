import {Dices} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {useState} from "react";

interface RollSkillProps {
    bonus: number,
    dices: number,
    onValueChange: (skill: number) => void;
}

const RollSkill = ({bonus = 0, dices = 1, onValueChange}: RollSkillProps) => {
    const [skill, setStat] = useState<number | null>(null);
    const [rolling, setRolling] = useState<boolean>(false);

    const rollSkill = () => animateRoll(dices, bonus);

    const animateRoll = (
        diceCount: number,
        bonus: number
    ) => {
        setRolling(true);

        let count = 0;
        const interval = setInterval(() => {
            const tempValue = rollDice(diceCount) + bonus;
            setStat(tempValue);
            count++;

            if (count > 10) {
                clearInterval(interval);
                const finalValue = rollDice(diceCount) + bonus;
                setStat(finalValue);
                setRolling(false);
                onValueChange(finalValue);
            }
        }, 100);
    };

    const rollDice = (count: number): number => {
        let total = 0;
        for (let i = 0; i < count; i++) {
            total += Math.floor(Math.random() * 6) + 1;
        }
        return total;
    };

    return <>
        <p className="text-sm text-muted-foreground">
            Dobj {dices} kockával, és az eredményhez adjál {bonus}-t.
        </p>
        <div className="flex items-center gap-4">
            <Button
                variant="outline"
                onClick={rollSkill}
                disabled={rolling}
                className="flex-1"
            >
                <Dices className="w-4 h-4 mr-2"/>
                {rolling ? "Dobás..." : dices + "D6 + " + bonus}
            </Button>
            {skill !== null && (
                <div className="text-3xl font-bold text-primary w-20 text-center">
                    {skill}
                </div>
            )}
        </div>
    </>
};

export default RollSkill;

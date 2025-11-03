import {
    Apple, ChartColumnStacked,
    CircleQuestionMark,
    CircleStar,
    Clover,
    Coins,
    Drumstick,
    Gem,
    Hammer,
    Heart,
    Shield,
    Skull,
    Sword,
    User,
    Zap
} from "lucide-react";

interface IconProps {
    type: string
}

const Icon = ({type}: IconProps) => {
    if (type === undefined) {
        return <CircleQuestionMark className="w-4 h-4 text-indigo-950"/>;
    }

    switch (type.toLowerCase()) {
        case "életerő":
            return <Heart className="w-4 h-4 text-destructive"/>;
        case "ügyesség":
            return <Zap className="w-4 h-4 text-accent"/>;
        case "szerencse":
            return <Clover className="w-4 h-4 text-lime-500"/>;
        case "becsület":
            return <CircleStar className="w-4 h-4 text-muted-foreground"/>;
        case "arany":
            return <Coins className="w-4 h-4 text-accent"/>;
        case "élelem":
            return <Apple className="w-4 h-4 text-green-600"/>;
        case "hős":
            return <Shield className="w-4 h-4 text-primary"/>;
        case "élő":
            return <Sword className="w-4 h-4 text-destructive"/>;
        case "halott":
            return <Skull className="w-4 h-4 text-muted-foreground"/>;
        case "gold":
            return <Coins className="w-4 h-4 text-primary"/>;
        case "weapon":
            return <Sword className="w-4 h-4 text-primary"/>;
        case "tool":
            return <Hammer className="w-4 h-4 text-primary"/>;
        case "jewelry":
            return <Gem className="w-4 h-4 text-primary"/>;
        case "food":
            return <Drumstick className="w-4 h-4 text-primary"/>;
        case "companion":
            return <User className="w-4 h-4 text-primary"/>;
        case "stat":
            return <ChartColumnStacked className="w-4 h-4 text-primary"/>;
        case "protection":
            return <Shield className="w-4 h-4 text-primary"/>;
        default:
            return <CircleQuestionMark className="w-4 h-4 text-primary"/>;
    }
};

export default Icon;

import {Apple, Clover, Coins, Heart, Scroll, Shield, ShieldQuestion, Skull, Sword, Zap} from "lucide-react";

interface IconProps {
    type: string
}

const Icon = ({type}: IconProps) => {

    switch (type.toLowerCase()) {
        case "életerő":
            return <Heart className="w-4 h-4 text-destructive"/>;
        case "ügyesség":
            return <Zap className="w-4 h-4 text-accent"/>;
        case "szerencse":
            return <Clover className="w-4 h-4 text-lime-500"/>;
        case "becsület":
            return <Scroll className="w-4 h-4 text-muted-foreground"/>;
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
        default:
            return <ShieldQuestion className="w-4 h-4 text-indigo-950"/>;
    }
};

export default Icon;

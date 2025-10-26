import {Progress} from "@/components/ui/progress.tsx";
import Icon from "@/components/Icon.tsx";

interface StatInfoProps {
    title: string,
    actualValue?: number,
    maxValue?: number,
    onClick?: () => void,
    disabled?: boolean
}

const StatInfo = ({title = '', actualValue, maxValue, onClick, disabled = false}: StatInfoProps) => {
    const valuePercent = (actualValue / maxValue) * 100;
    const isClickable = onClick && !disabled;

    return (
        <div 
            className={isClickable ? "cursor-pointer hover:bg-muted/50 rounded-md p-2 -m-2 transition-colors" : ""}
            onClick={isClickable ? onClick : undefined}
            style={disabled ? { opacity: 0.5, pointerEvents: 'none' } : {}}
        >
            <div className={`flex items-center justify-between ${maxValue? "mb-2":""}`}>
                <div className="flex items-center gap-2">
                    <Icon type={title}/>
                    <span className="font-semibold text-sm">{title}</span>
                </div>
                {maxValue && <span className="text-sm font-bold">{actualValue} / {maxValue}</span>}
                {(!maxValue && actualValue) && <span className="text-sm font-bold">{actualValue}</span>}
            </div>
            {maxValue && <Progress value={valuePercent} className="h-2"/>}
        </div>
    );
};

export default StatInfo;

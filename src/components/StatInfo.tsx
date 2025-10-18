import {Heart} from "lucide-react";
import {Progress} from "@/components/ui/progress.tsx";
import Icon from "@/components/Icon.tsx";

interface StatInfoProps {
    title: string,
    actualValue: number,
    maxValue?: number
}

const StatInfo = ({title = '', actualValue, maxValue}: StatInfoProps) => {
    const valuePercent = (actualValue / maxValue) * 100;

    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Icon type={title} />
                    <span className="font-semibold text-sm">{title}</span>
                </div>
                {maxValue && <span className="text-sm font-bold">{actualValue} / {maxValue}</span>}
                {!maxValue && <span className="text-sm font-bold">{actualValue}</span>}
            </div>
            {maxValue && <Progress value={valuePercent} className="h-2"/>}
        </div>
    );
};

export default StatInfo;

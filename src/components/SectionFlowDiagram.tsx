import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {useEffect, useRef, useState} from "react";
import {Minus, Plus, RotateCcw} from "lucide-react";
import mermaid from "mermaid";

interface Section {
    id: string;
    section_number: number;
    text: string;
    section_type: string;
}

interface Choice {
    section_id: string;
    next_section: number;
    next_section_on_failure?: number;
    text: string;
}

interface SectionFlowDiagramProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    sections: Section[];
    choices: Choice[];
}

export const SectionFlowDiagram = ({
                                       open,
                                       onOpenChange,
                                       sections,
                                       choices,
                                   }: SectionFlowDiagramProps) => {
    const mermaidRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const initialized = useRef(false);
    const [scale, setScale] = useState(5); // nagyobb kezdő zoom
    const [isPanning, setIsPanning] = useState(false);
    const [position, setPosition] = useState({x: 0, y: 0});
    const [lastMouse, setLastMouse] = useState<{ x: number; y: number } | null>(null);

    // === Mermaid init ===
    useEffect(() => {
        if (!initialized.current) {
            mermaid.initialize({
                startOnLoad: false,
                theme: "default",
                themeVariables: {
                    primaryColor: "#f8fafc",
                    primaryTextColor: "#0f172a",
                    primaryBorderColor: "#94a3b8",
                    lineColor: "#334155",
                    secondaryColor: "#93c5fd",
                    tertiaryColor: "#e2e8f0",
                },
            });
            initialized.current = true;
        }
    }, []);

    // === Diagram render ===
    useEffect(() => {
        if (open) {
            const timeout = setTimeout(() => {
                renderDiagram();
            }, 300);
            return () => clearTimeout(timeout);
        }
    }, [open, sections, choices]);

    const renderDiagram = async () => {
        if (!mermaidRef.current) return;
        try {
            const diagram = generateMermaidDiagram();
            console.log(diagram);
            const {svg} = await mermaid.render("section-flow-diagram", diagram);
            mermaidRef.current.innerHTML = svg;
        } catch (error) {
            console.error("Mermaid render error:", error);
        }
    };

    const generateMermaidDiagram = () => {
        const lines: string[] = ["graph TD"];

        const choicesBySection = new Map<string, Choice[]>();
        choices.forEach((choice) => {
            const arr = choicesBySection.get(choice.section_id) || [];
            arr.push(choice);
            choicesBySection.set(choice.section_id, arr);
        });

        sections.forEach((section) => {
            const sectionNum = section.section_number;
            const sectionType = section.section_type;

            lines.push(`S${sectionNum}["#${sectionNum}"]`);
            if (sectionType==='halál'){
                lines.push(`class S${sectionNum} death`);
            }
            if (sectionType==='harc'){
                lines.push(`class S${sectionNum} fight`);
            }

            const sectionChoices = choicesBySection.get(section.id) || [];
            sectionChoices.forEach((choice) => {
                const targetNum = choice.next_section;
                lines.push(`S${sectionNum} --> S${targetNum}`);

                if (
                    choice.next_section_on_failure &&
                    choice.next_section_on_failure !== targetNum
                ) {
                    lines.push(
                        `S${sectionNum} -.-> S${choice.next_section_on_failure}`
                    );
                }
            });
        });

        lines.push(
            `classDef default fill:#f8fafc,stroke:#94a3b8,color:#0f172a`,
            `classDef start fill:#3b82f6,stroke:#1e40af,stroke-width:3px,color:#fff`,
            `classDef fight fill:#bd284d,stroke:#7d1831,stroke-width:3px,color:#fff`,
            `classDef death fill:#4b4b4b,stroke:#000000,stroke-width:3px,color:#fff`
        );
        lines.push(`class S1 start`);

        return lines.join("\n");
    };

    // === Zoom funkció ===
    const zoom = (delta: number) => {
        setScale((prev) => Math.min(Math.max(prev + delta, 0.3), 100));
    };

    const resetZoom = () => {
        setScale(5);
        setPosition({x: 0, y: 0});
    };

    // === Egérhúzásos mozgatás (pan) ===
    const handleMouseDown = (e: React.MouseEvent) => {
        setIsPanning(true);
        setLastMouse({x: e.clientX, y: e.clientY});
        if (containerRef.current) containerRef.current.style.cursor = "grabbing";
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isPanning || !lastMouse) return;
        const dx = e.clientX - lastMouse.x;
        const dy = e.clientY - lastMouse.y;
        setPosition((prev) => ({x: prev.x + dx, y: prev.y + dy}));
        setLastMouse({x: e.clientX, y: e.clientY});
    };

    const handleMouseUp = () => {
        setIsPanning(false);
        if (containerRef.current) containerRef.current.style.cursor = "grab";
    };

    const zoomSize = 1;
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle>Fejezetek gráfja</DialogTitle>
                </DialogHeader>

                <div className="mt-4 relative">
                    {/* Zoom vezérlők */}

                    {/* Diagram container */}
                    <div
                        ref={containerRef}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        onWheel={(e) => zoom(e.deltaY > 0 ? -1 * zoomSize : zoomSize)}
                        className="relative w-full h-[70vh] overflow-hidden rounded-lg border bg-white cursor-grab"
                    >
                        <div
                            ref={mermaidRef}
                            style={{
                                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                                transformOrigin: "center center",
                            }}
                            className="flex justify-center items-center min-h-[500px] transition-transform duration-100 ease-linear"
                        />
                        <div
                            className="absolute bottom-2 right-2 z-10 flex gap-2 bg-white/80 backdrop-blur-sm rounded-lg shadow p-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => zoom(zoomSize)}
                                title="Nagyítás"
                            >
                                <Plus className="h-4 w-4"/>
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => zoom(-1 * zoomSize)}
                                title="Kicsinyítés"
                            >
                                <Minus className="h-4 w-4"/>
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={resetZoom}
                                title="Alaphelyzet"
                            >
                                <RotateCcw className="h-4 w-4"/>
                            </Button>
                        </div>
                    </div>

                    <p className="text-sm text-gray-500 mt-4">
                        A diagram a fejezetek közötti útvonalakat mutatja. A kék színű
                        csomópont az első fejezet. Egérrel mozgatva és a + / − gombokkal
                        nagyíthatod vagy kicsinyítheted a nézetet.
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
};

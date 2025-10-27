import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEffect, useRef } from "react";
import mermaid from "mermaid";

interface Section {
  id: string;
  section_number: number;
  text: string;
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

export const SectionFlowDiagram = ({ open, onOpenChange, sections, choices }: SectionFlowDiagramProps) => {
  const mermaidRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({ 
      startOnLoad: true,
      theme: 'dark',
      themeVariables: {
        primaryColor: '#1e293b',
        primaryTextColor: '#e2e8f0',
        primaryBorderColor: '#334155',
        lineColor: '#64748b',
        secondaryColor: '#059669',
        tertiaryColor: '#0f172a',
      }
    });
  }, []);

  useEffect(() => {
    if (open && mermaidRef.current) {
      const diagram = generateMermaidDiagram();
      mermaid.render('mermaid-diagram', diagram).then(({ svg }) => {
        if (mermaidRef.current) {
          mermaidRef.current.innerHTML = svg;
        }
      });
    }
  }, [open, sections, choices]);

  const generateMermaidDiagram = () => {
    const sectionMap = new Map(sections.map(s => [s.id, s.section_number]));
    const lines: string[] = ['graph TD'];
    
    // Csoportosítjuk a választásokat section_id szerint
    const choicesBySection = new Map<string, Choice[]>();
    choices.forEach(choice => {
      const existing = choicesBySection.get(choice.section_id) || [];
      existing.push(choice);
      choicesBySection.set(choice.section_id, existing);
    });

    // Minden section-höz hozzáadjuk a kapcsolatokat
    sections.forEach(section => {
      const sectionChoices = choicesBySection.get(section.id) || [];
      const sectionNum = section.section_number;
      
      // Node definíció rövidített szöveggel
      const shortText = section.text.substring(0, 30).replace(/"/g, "'") + (section.text.length > 30 ? "..." : "");
      lines.push(`    S${sectionNum}["#${sectionNum}: ${shortText}"]`);
      
      if (sectionChoices.length > 0) {
        sectionChoices.forEach((choice, idx) => {
          const targetNum = choice.next_section;
          const choiceText = choice.text.substring(0, 20).replace(/"/g, "'") + (choice.text.length > 20 ? "..." : "");
          
          // Kapcsolat a választással
          lines.push(`    S${sectionNum} -->|"${choiceText}"| S${targetNum}`);
          
          // Ha van kudarcági célpont is
          if (choice.next_section_on_failure && choice.next_section_on_failure !== targetNum) {
            lines.push(`    S${sectionNum} -.->|"Kudarc"| S${choice.next_section_on_failure}`);
          }
        });
      }
    });

    // Styling
    lines.push(`    classDef default fill:#1e293b,stroke:#334155,stroke-width:2px,color:#e2e8f0`);
    lines.push(`    classDef start fill:#059669,stroke:#047857,stroke-width:3px,color:#fff`);
    lines.push(`    class S1 start`);

    return lines.join('\n');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Fejezetek gráfja</DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          <div 
            ref={mermaidRef}
            className="flex justify-center items-center min-h-[400px] bg-muted/20 rounded-lg p-4"
          />
          <p className="text-sm text-muted-foreground mt-4">
            A diagram a fejezetek közötti választási útvonalakat mutatja. A zöld színű az első fejezet.
            A szaggatott vonal a kudarc esetén történő átmenetet jelöli.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

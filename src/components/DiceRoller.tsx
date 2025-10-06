import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dices } from "lucide-react";

const DiceRoller = () => {
  const [result, setResult] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  const rollDice = () => {
    setIsRolling(true);
    setResult(null);

    // Simulate rolling animation
    let count = 0;
    const interval = setInterval(() => {
      setResult(Math.floor(Math.random() * 6) + 1);
      count++;
      if (count > 10) {
        clearInterval(interval);
        const finalResult = Math.floor(Math.random() * 6) + 1;
        setResult(finalResult);
        setIsRolling(false);
      }
    }, 100);
  };

  return (
    <section className="py-24 px-4 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto max-w-3xl text-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Próbáld ki a{" "}
              <span className="text-primary">Kockadobást</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Élőben, valós időben - a szerencse veled van?
            </p>
          </div>

          <Card className="p-12 shadow-2xl border-2 border-border/50 bg-card/95 backdrop-blur">
            <div className="space-y-8">
              {/* Dice Display */}
              <div className="relative">
                <div
                  className={`w-32 h-32 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent shadow-2xl flex items-center justify-center transition-transform duration-300 ${
                    isRolling ? "animate-spin" : ""
                  }`}
                >
                  {result ? (
                    <div className="text-6xl font-bold text-primary-foreground">
                      {result}
                    </div>
                  ) : (
                    <Dices className="w-16 h-16 text-primary-foreground" />
                  )}
                </div>

                {/* Animated rings when rolling */}
                {isRolling && (
                  <>
                    <div className="absolute inset-0 animate-ping opacity-20">
                      <div className="w-32 h-32 mx-auto rounded-2xl bg-primary" />
                    </div>
                  </>
                )}
              </div>

              {/* Result Text */}
              {result && !isRolling && (
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <p className="text-2xl font-semibold text-primary">
                    Dobás eredménye: {result}
                  </p>
                  {result === 6 && (
                    <p className="text-sm text-accent mt-2">
                      🎉 Kritikus siker!
                    </p>
                  )}
                  {result === 1 && (
                    <p className="text-sm text-destructive mt-2">
                      💥 Kritikus kudarc!
                    </p>
                  )}
                </div>
              )}

              {/* Roll Button */}
              <Button
                variant="hero"
                size="xl"
                onClick={rollDice}
                disabled={isRolling}
                className="w-full max-w-xs mx-auto"
              >
                {isRolling ? "Dobás..." : "Dobj kockával!"}
                <Dices />
              </Button>

              <p className="text-sm text-muted-foreground">
                Ez csak egy demo - a játékban minden dobás számít!
              </p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default DiceRoller;

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Clock,
  TrendingUp,
  Star,
  Users,
  Play,
  BookOpen,
  Heart,
  Shield,
  Zap,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import fantasyImg from "@/assets/adventure-fantasy-1.jpg";
import wizardImg from "@/assets/fire-mountain-wizard.jpg";

const adventureData = {
  1: {
    id: 1,
    title: "A Tűzhegy Varázslója",
    category: "fantasy",
    image: fantasyImg,
    heroImage: wizardImg,
    difficulty: "Közepes",
    duration: "45 perc",
    rating: 4.8,
    players: 12453,
    description:
      "Egyedül te állhatsz szemben a gonosz varázslóval, aki a Tűzhegy mélyén rejtőzik.",
    longDescription: `A Tűzhegy egy ősi vulkán, melynek mélyén egy gonosz varázsló építette fel tornyát. 
    Évek óta terrorral tartja rettegésben a közeli falvakat, és senki sem merte még felkeresni.
    
    Te vagy az egyetlen, aki kellő bátorsággal és ügyességgel rendelkezik ehhez a küldetéshez.
    A falusiak utolsó reményként tekintenek rád - sikerülni fog legyőznöd a Tűzhegy Varázslóját?
    
    Ez a kaland tele van veszélyekkel, rejtélyekkel és nehéz döntésekkel. Minden lépésed számít,
    és csak a legokosabb és legmerészebb kalandorok juthatnak el a végéig.`,
    chapters: 156,
    choices: 89,
    endings: 12,
    tags: ["Varázsló", "Vulkán", "Klasszikus", "KJK Original"],
    initialStats: {
      health: 24,
      skill: 12,
      luck: 10,
    },
  },
};

const AdventureDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isStarting, setIsStarting] = useState(false);

  const adventure = id ? adventureData[parseInt(id) as keyof typeof adventureData] : undefined;

  if (!adventure) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Kaland nem található</h1>
          <Button onClick={() => navigate("/kalandok")}>
            Vissza a kalandokhoz
          </Button>
        </div>
      </div>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Könnyű":
        return "bg-green-500/10 text-green-600 dark:text-green-400";
      case "Közepes":
        return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400";
      case "Nehéz":
        return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
      case "Nagyon Nehéz":
        return "bg-red-500/10 text-red-600 dark:text-red-400";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const handleStartAdventure = () => {
    setIsStarting(true);
    setTimeout(() => {
      navigate(`/jatek/${id}`);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-96 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${adventure.heroImage})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20" />
          </div>

          <div className="relative z-10 container mx-auto px-4 h-full flex items-end pb-8">
            <div className="space-y-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/kalandok")}
                className="mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Vissza a kalandokhoz
              </Button>

              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="capitalize">
                    {adventure.category}
                  </Badge>
                  <Badge
                    variant="secondary"
                    className={getDifficultyColor(adventure.difficulty)}
                  >
                    <TrendingUp className="w-3 h-3" />
                    {adventure.difficulty}
                  </Badge>
                </div>

                <h1 className="text-4xl md:text-6xl font-bold text-foreground">
                  {adventure.title}
                </h1>

                <p className="text-xl text-muted-foreground max-w-2xl">
                  {adventure.description}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Description */}
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">A kalandról</h2>
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    {adventure.longDescription.split("\n").map((paragraph, index) => (
                      <p key={index} className="mb-4 text-muted-foreground leading-relaxed">
                        {paragraph.trim()}
                      </p>
                    ))}
                  </div>
                </Card>

                {/* Stats Overview */}
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Kaland statisztikák</h2>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <BookOpen className="w-8 h-8 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold">{adventure.chapters}</div>
                      <div className="text-sm text-muted-foreground">Fejezet</div>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <Star className="w-8 h-8 mx-auto mb-2 text-accent" />
                      <div className="text-2xl font-bold">{adventure.choices}</div>
                      <div className="text-sm text-muted-foreground">Döntés</div>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold">{adventure.endings}</div>
                      <div className="text-sm text-muted-foreground">Befejezés</div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Quick Info */}
                <Card className="p-6">
                  <h3 className="font-bold mb-4">Kaland információk</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">Időtartam</span>
                      </div>
                      <span className="font-semibold">{adventure.duration}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-accent" />
                        <span className="text-sm">Értékelés</span>
                      </div>
                      <span className="font-semibold">{adventure.rating}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">Játékosok</span>
                      </div>
                      <span className="font-semibold">
                        {adventure.players.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Starting Stats */}
                <Card className="p-6">
                  <h3 className="font-bold mb-4">Kezdő statisztikák</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-destructive" />
                          <span className="text-sm font-semibold">Életerő</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.initialStats.health}</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-accent" />
                          <span className="text-sm font-semibold">Ügyesség</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.initialStats.skill}</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-primary" />
                          <span className="text-sm font-semibold">Szerencse</span>
                        </div>
                        <span className="text-sm font-bold">{adventure.initialStats.luck}</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                  </div>
                </Card>

                {/* Tags */}
                <Card className="p-6">
                  <h3 className="font-bold mb-4">Címkék</h3>
                  <div className="flex flex-wrap gap-2">
                    {adventure.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </Card>

                {/* Start Button */}
                <Button
                  variant="hero"
                  size="xl"
                  className="w-full"
                  onClick={handleStartAdventure}
                  disabled={isStarting}
                >
                  {isStarting ? (
                    "Kaland indítása..."
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Kezdd el a kalandot
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AdventureDetail;
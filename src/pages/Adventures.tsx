import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Clock,
  TrendingUp,
  Star,
  Search,
  Flame,
  Skull,
  Rocket,
  Crown,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import fantasyImg from "@/assets/adventure-fantasy-1.jpg";
import horrorImg from "@/assets/adventure-horror-1.jpg";
import scifiImg from "@/assets/adventure-scifi-1.jpg";
import historicalImg from "@/assets/adventure-historical-1.jpg";

const categories = [
  { id: "all", name: "Összes", icon: Star },
  { id: "fantasy", name: "Fantasy", icon: Flame },
  { id: "horror", name: "Horror", icon: Skull },
  { id: "scifi", name: "Sci-Fi", icon: Rocket },
  { id: "historical", name: "Történelmi", icon: Crown },
];

const adventures = [
  {
    id: 1,
    title: "A Tűzhegy Varázslója",
    category: "fantasy",
    image: fantasyImg,
    difficulty: "Közepes",
    duration: "45 perc",
    rating: 4.8,
    players: 12453,
    description:
      "Egyedül te állhatsz szemben a gonosz varázslóval, aki a Tűzhegy mélyén rejtőzik.",
  },
  {
    id: 2,
    title: "A Kísértetkastély Titka",
    category: "horror",
    image: horrorImg,
    difficulty: "Nehéz",
    duration: "60 perc",
    rating: 4.6,
    players: 8932,
    description:
      "Egy régi kastélyban töltött éjszaka során sötét titkok kerülnek napvilágra.",
  },
  {
    id: 3,
    title: "Utazás a Csillagokhoz",
    category: "scifi",
    image: scifiImg,
    difficulty: "Közepes",
    duration: "50 perc",
    rating: 4.9,
    players: 15678,
    description:
      "2145-öt írunk. Az emberiség első mélyűr küldetése veszélybe került.",
  },
  {
    id: 4,
    title: "A Kalózok Kincse",
    category: "historical",
    image: historicalImg,
    difficulty: "Könnyű",
    duration: "35 perc",
    rating: 4.7,
    players: 10234,
    description:
      "Egy titokzatos térkép vezet a legendás kalózkincshez a Karib-tengeren.",
  },
  {
    id: 5,
    title: "Az Elveszett Birodalom",
    category: "fantasy",
    image: fantasyImg,
    difficulty: "Nehéz",
    duration: "75 perc",
    rating: 4.9,
    players: 20145,
    description:
      "Egy ősi birodalom romjai között kell megtalálnod az igazság kardját.",
  },
  {
    id: 6,
    title: "Éjféli Rémálom",
    category: "horror",
    image: horrorImg,
    difficulty: "Nagyon Nehéz",
    duration: "55 perc",
    rating: 4.5,
    players: 6721,
    description:
      "Egy elhagyott elmegyógyintézetben ébredve próbálj meg életben maradni.",
  },
];

const Adventures = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAdventures = adventures.filter((adventure) => {
    const matchesCategory =
      selectedCategory === "all" || adventure.category === selectedCategory;
    const matchesSearch = adventure.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 px-4 bg-gradient-to-b from-muted/30 to-background">
          <div className="container mx-auto max-w-7xl text-center space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Válassz <span className="text-primary">Kalandot</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Több mint 100 interaktív történet vár rád. Melyiket választod?
            </p>

            {/* Search */}
            <div className="max-w-xl mx-auto pt-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Keress kalandokat..."
                  className="pl-10 h-12"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-8 px-4 border-b border-border bg-card/50">
          <div className="container mx-auto max-w-7xl">
            <div className="flex gap-3 overflow-x-auto pb-2">
              {categories.map((category) => {
                const Icon = category.icon;
                const isActive = selectedCategory === category.id;
                return (
                  <Button
                    key={category.id}
                    variant={isActive ? "default" : "outline"}
                    className="flex-shrink-0"
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <Icon className="w-4 h-4" />
                    {category.name}
                  </Button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Adventures Grid */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-7xl">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredAdventures.map((adventure, index) => (
                <Card
                  key={adventure.id}
                  className="overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group cursor-pointer"
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={adventure.image}
                      alt={adventure.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                    
                    {/* Rating Badge */}
                    <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1">
                      <Star className="w-4 h-4 fill-accent text-accent" />
                      <span className="font-semibold text-sm">
                        {adventure.rating}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                        {adventure.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {adventure.description}
                      </p>
                    </div>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-2">
                      <Badge
                        variant="secondary"
                        className={getDifficultyColor(adventure.difficulty)}
                      >
                        <TrendingUp className="w-3 h-3" />
                        {adventure.difficulty}
                      </Badge>
                      <Badge variant="secondary">
                        <Clock className="w-3 h-3" />
                        {adventure.duration}
                      </Badge>
                    </div>

                    {/* Players */}
                    <div className="text-xs text-muted-foreground pt-2 border-t border-border">
                      {adventure.players.toLocaleString()} játékos
                    </div>

                    {/* CTA */}
                    <Link to={`/kalandok/${adventure.id}`}>
                      <Button variant="hero" className="w-full">
                        Kezdd el a kalandot
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>

            {/* No Results */}
            {filteredAdventures.length === 0 && (
              <div className="text-center py-16">
                <p className="text-xl text-muted-foreground">
                  Nem találtunk kalandot a keresési feltételeknek megfelelően.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                >
                  Töröld a szűrőket
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Adventures;

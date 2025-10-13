import { useState, useEffect } from "react";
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
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

import fantasyImg from "@/assets/adventure-fantasy-1.jpg";
import horrorImg from "@/assets/adventure-horror-1.jpg";
import scifiImg from "@/assets/adventure-scifi-1.jpg";
import historicalImg from "@/assets/adventure-historical-1.jpg";

const iconMap = {
  Star,
  Flame,
  Skull,
  Rocket,
  Crown,
};

const imageMap: Record<string, string> = {
  "adventure-fantasy-1.jpg": fantasyImg,
  "adventure-horror-1.jpg": horrorImg,
  "adventure-scifi-1.jpg": scifiImg,
  "adventure-historical-1.jpg": historicalImg,
};

const Adventures = () => {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [adventures, setAdventures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const categories = [
    { id: "all", name: "Összes", icon: "Star" },
    { id: "fantasy", name: "Fantasy", icon: "Flame" },
    { id: "horror", name: "Horror", icon: "Skull" },
    { id: "scifi", name: "Sci-Fi", icon: "Rocket" },
    { id: "historical", name: "Történelmi", icon: "Crown" },
  ];

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      let adminStatus = false;
      
      if (user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .maybeSingle();

        adminStatus = !!roleData;
        setIsAdmin(adminStatus);
      }
      
      await loadAdventures(adminStatus);
    } catch (error) {
      console.error("Error checking admin status:", error);
      await loadAdventures(false);
    }
  };

  const loadAdventures = async (adminStatus: boolean) => {
    try {
      setLoading(true);
      let query = supabase
        .from("adventures")
        .select("*")
        .order("created_at", { ascending: false });

      // Ha nem admin, csak a publikált kalandokat mutassuk
      if (!adminStatus) {
        query = query.eq("published", true);
      }

      const { data, error } = await query;

      if (error) throw error;

      setAdventures(data || []);
    } catch (error) {
      console.error("Error loading adventures:", error);
      toast({
        title: "Hiba",
        description: "Nem sikerült betölteni a kalandokat.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredAdventures = adventures.filter((adventure) => {
    const adventureCategories = Array.isArray(adventure.categories) ? adventure.categories : [];
    const matchesCategory =
      selectedCategory === "all" || adventureCategories.includes(selectedCategory);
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
              Kalandok
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Fedezd fel a képzelet határát nem ismerő kalandokat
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
                const IconComponent = iconMap[category.icon as keyof typeof iconMap];
                const isActive = selectedCategory === category.id;
                return (
                  <Button
                    key={category.id}
                    variant={isActive ? "default" : "outline"}
                    className="flex-shrink-0"
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <IconComponent className="w-4 h-4" />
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
            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Kalandok betöltése...</p>
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredAdventures.map((adventure, index) => {
                    const adventureCategories = Array.isArray(adventure.categories) ? adventure.categories : [];
                    const primaryCategory = adventureCategories[0] || "fantasy";
                    const imageSrc = adventure.cover_image || imageMap["adventure-fantasy-1.jpg"];
                    
                    return (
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
                            src={imageSrc}
                            alt={adventure.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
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
                            <Badge variant="secondary" className="capitalize">
                              {primaryCategory}
                            </Badge>
                          </div>

                          {/* CTA */}
                          <Link to={`/kaland/${adventure.id}`}>
                            <Button variant="hero" className="w-full">
                              Kezdd el a kalandot
                            </Button>
                          </Link>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                {/* No Results */}
                {filteredAdventures.length === 0 && (
                  <div className="text-center py-16">
                    <p className="text-xl text-muted-foreground">
                      Nem találtunk kalandot ezekkel a szűrőkkel.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("all");
                      }}
                    >
                      Szűrők törlése
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Adventures;

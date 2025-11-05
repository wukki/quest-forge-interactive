import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Adventures from "./pages/Adventures";
import AdventureDetail from "./pages/AdventureDetail";
import CharacterCreationPage from "./pages/CharacterCreationPage";
import GamePlay from "./pages/GamePlay";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import AdminAdventureEdit from "./pages/AdminAdventureEdit";
import AdminSectionEditor from "./pages/AdminSectionEditor";
import NotFound from "./pages/NotFound";
import AdminUsers from "@/pages/AdminUsers.tsx";
import AdminAdventures from "@/pages/AdminAdventures.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/kalandok" element={<Adventures />} />
          <Route path="/kaland/:id" element={<AdventureDetail />} />
          <Route path="/kaland/:id/karakter" element={<CharacterCreationPage />} />
          <Route path="/jatek/:id" element={<GamePlay />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/adventures" element={<AdminAdventures />} />
          <Route path="/admin/kaland/:id" element={<AdminAdventureEdit />} />
          <Route path="/admin/kaland/:adventureId/fejezetek" element={<AdminSectionEditor />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

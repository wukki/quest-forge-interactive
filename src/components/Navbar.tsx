import { BookOpen, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg">Interactive Quest</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive("/") ? "text-primary" : "text-foreground"
              }`}
            >
              Főoldal
            </Link>
            <Link
              to="/kalandok"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive("/kalandok") ? "text-primary" : "text-foreground"
              }`}
            >
              Kalandok
            </Link>
            <Link
              to="/kozosseg"
              className="text-sm font-medium transition-colors hover:text-primary text-foreground"
            >
              Közösség
            </Link>
            <Link
              to="/rolunk"
              className="text-sm font-medium transition-colors hover:text-primary text-foreground"
            >
              Rólunk
            </Link>
            <Link to="/auth">
              <Button variant="hero" size="sm">
                Bejelentkezés
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-4 animate-in slide-in-from-top-2">
            <Link
              to="/"
              className={`block text-sm font-medium transition-colors hover:text-primary ${
                isActive("/") ? "text-primary" : "text-foreground"
              }`}
              onClick={() => setIsOpen(false)}
            >
              Főoldal
            </Link>
            <Link
              to="/kalandok"
              className={`block text-sm font-medium transition-colors hover:text-primary ${
                isActive("/kalandok") ? "text-primary" : "text-foreground"
              }`}
              onClick={() => setIsOpen(false)}
            >
              Kalandok
            </Link>
            <Link
              to="/kozosseg"
              className="block text-sm font-medium transition-colors hover:text-primary text-foreground"
              onClick={() => setIsOpen(false)}
            >
              Közösség
            </Link>
            <Link
              to="/rolunk"
              className="block text-sm font-medium transition-colors hover:text-primary text-foreground"
              onClick={() => setIsOpen(false)}
            >
              Rólunk
            </Link>
            <Link to="/auth" onClick={() => setIsOpen(false)}>
              <Button variant="hero" size="sm" className="w-full">
                Bejelentkezés
              </Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

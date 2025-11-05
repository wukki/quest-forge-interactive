import {BookOpen, LogOut, Menu, Shield, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import {useEffect, useState} from "react";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {supabase} from "@/integrations/supabase/client";
import content from "@/data/content.json";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@radix-ui/react-dropdown-menu";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [adminIsOpen, setAdminIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { navigation } = content;

  useEffect(() => {
    // Check auth state
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkAdminStatus(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkAdminStatus(session.user.id);
      } else {
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAdminStatus = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    setIsAdmin(!!data);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
    setIsOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg">{navigation.brand}</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navigation.links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive(link.path) ? "text-primary" : "text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <Link
                to="/profil"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive("/profil") ? "text-primary" : "text-foreground"
                }`}
              >
                Profil
              </Link>
            )}
            {isAdmin && (
                <DropdownMenu>
                    <DropdownMenuTrigger>
                        <div className={`text-sm font-medium transition-colors hover:text-primary ${
                            isActive("/admin") ? "text-primary" : "text-foreground"
                        } cursor-pointer flex justify-start items-center`}>
                            <Shield className="w-4 h-4"/>
                            Admin
                        </div>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="start"
                        className="bg-secondary dark:bg-gray-900 shadow-md rounded-lg p-2"
                    >
                        <DropdownMenuItem>
                            <Link
                                to="/admin/users"
                                className={`text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                                    isActive("/admin/users") ? "text-primary" : "text-foreground"
                                }`}
                            >
                                Felhasználók
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <Link
                                to="/admin/adventures"
                                className={`text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                                    isActive("/admin/adventures") ? "text-primary" : "text-foreground"
                                }`}
                            >
                                Kalandok
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
            {user ? (
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Kijelentkezés
              </Button>
            ) : (
              <Link to="/auth">
                <Button variant="hero" size="sm">
                  {navigation.authButton}
                </Button>
              </Link>
            )}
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
            {navigation.links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block text-sm font-medium transition-colors hover:text-primary ${
                  isActive(link.path) ? "text-primary" : "text-foreground"
                }`}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <Link
                to="/profil"
                className={`block text-sm font-medium transition-colors hover:text-primary ${
                  isActive("/profil") ? "text-primary" : "text-foreground"
                }`}
                onClick={() => setIsOpen(false)}
              >
                Profil
              </Link>
            )}
            {isAdmin && (
              <div
                className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                  isActive("/admin") ? "text-primary" : "text-foreground"
                }`}
                onClick={() => setAdminIsOpen(!adminIsOpen)}
              >
                <Shield className="w-4 h-4" />
                Admin
              </div>
            )}
              {adminIsOpen &&(
                  <>
                          <Link onClick={() => setIsOpen(false)}
                              to="/admin/users"
                              className={`pl-6 text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                                  isActive("/admin/users") ? "text-primary" : "text-foreground"
                              }`}
                          >
                              Felhasználók
                          </Link>
                          <Link onClick={() => setIsOpen(false)}
                              to="/admin/adventures"
                              className={`pl-6 text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                                  isActive("/admin/adventures") ? "text-primary" : "text-foreground"
                              }`}
                          >
                              Kalandok
                          </Link>
                  </>
        )}

            {user ? (
              <Button variant="outline" size="sm" className="w-full" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-2" />
                Kijelentkezés
              </Button>
            ) : (
              <Link to="/auth" onClick={() => setIsOpen(false)}>
                <Button variant="hero" size="sm" className="w-full">
                  {navigation.authButton}
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

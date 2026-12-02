import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, X, User, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    try {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
      }).catch(err => console.log("Navbar: Error getting session:", err));

      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        (event, session) => {
          setUser(session?.user ?? null);
        }
      );

      return () => subscription.unsubscribe();
    } catch (error) {
      console.log("Navbar: Error in auth setup:", error);
    }
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate("/");
    } catch (error) {
      console.log("Navbar: Error during logout:", error);
      navigate("/");
    }
  };

  const navLinks = [
    { path: "/", label: "Início" },
    { path: "/about", label: "Sobre" },
    { path: "/support", label: "Suporte" },
  ];

  const userLinks = user
    ? [
        { path: "/upload", label: "Analisar" },
        { path: "/history", label: "Histórico" },
        { path: "/meal-plan", label: "Plano" },
        { path: "/workout", label: "Treinos" },
        { path: "/profile", label: "Perfil" },
      ]
    : [];

  const allLinks = [...navLinks, ...userLinks];

  return (
    <nav aria-label="Navegação superior" className="native-top-nav sticky top-0 z-50 border-b">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-14">
          <button
            type="button"
            aria-label="METAFIT — Início"
            onClick={() => navigate("/")}
            className="native-pressable flex items-center gap-2 rounded-xl px-1 py-1"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md"></div>
              <img 
                src={logo} 
                alt="METAFIT" 
                className="h-9 w-9 object-cover rounded-full border border-primary/30 shadow-sm relative z-10" 
              />
            </div>
            <span className="text-sm font-extrabold tracking-tight text-foreground">METAFIT</span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {allLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`text-sm transition-colors ${
                  location.pathname === link.path
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </button>
            ))}

            {user ? (
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
                <LogOut className="w-4 h-4" />
              </Button>
            ) : (
              <Button size="sm" onClick={() => navigate("/auth")}>
                Entrar
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="native-pressable rounded-xl p-2 md:hidden"
            aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <X className="w-5 h-5 text-foreground" />
            ) : (
              <Menu className="w-5 h-5 text-foreground" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div id="mobile-navigation" className="md:hidden py-4 space-y-1 border-t border-border/50">
            {allLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => {
                  navigate(link.path);
                  setIsOpen(false);
                }}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  location.pathname === link.path
                    ? "bg-muted text-foreground font-medium"
                    : "text-muted-foreground hover:bg-muted/50"
                }`}
              >
                {link.label}
              </button>
            ))}

            <div className="pt-2 border-t border-border/50">
              {user ? (
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              ) : (
                <Button
                  className="w-full"
                  onClick={() => {
                    navigate("/auth");
                    setIsOpen(false);
                  }}
                >
                  <User className="w-4 h-4 mr-2" />
                  Entrar
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

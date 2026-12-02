import { Home, ChefHat, User, Users, Camera, type LucideIcon } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

interface NavItem {
  icon: LucideIcon;
  label: string;
  path: string;
}

const leftItems: NavItem[] = [
  { icon: Home, label: "Início", path: "/" },
  { icon: ChefHat, label: "Receitas", path: "/angolan-recipes" },
];

const rightItems: NavItem[] = [
  { icon: Users, label: "Social", path: "/social" },
  { icon: User, label: "Perfil", path: "/profile" },
];

const MobileBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const NavButton = ({ icon: Icon, label, path }: NavItem) => {
    const isActive = location.pathname === path;
    return (
      <button
        type="button"
        aria-current={isActive ? "page" : undefined}
        aria-label={label}
        onClick={() => navigate(path)}
        className={cn(
          "native-tab native-pressable flex h-full flex-1 flex-col items-center justify-center gap-0.5",
          "min-w-[48px]",
          isActive ? "text-primary" : "native-secondary-text",
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
        <span className="text-[10px] font-medium">{label}</span>
      </button>
    );
  };

  return (
    <nav aria-label="Navegação principal" className="native-bottom-nav fixed inset-x-0 bottom-0 z-50 md:hidden">
      <div className="relative flex h-16 items-center justify-around px-1">
        {leftItems.map((item) => <NavButton key={item.path} {...item} />)}

        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            aria-label="Analisar refeição"
            onClick={() => navigate("/upload")}
            className="native-fab native-pressable absolute -top-5 flex items-center justify-center border-4 border-background bg-primary text-primary-foreground"
          >
            <Camera className="h-6 w-6" aria-hidden="true" />
          </button>
          <span className="mt-7 text-[10px] font-semibold text-primary">Analisar</span>
        </div>

        {rightItems.map((item) => <NavButton key={item.path} {...item} />)}
      </div>
    </nav>
  );
};

export default MobileBottomNav;

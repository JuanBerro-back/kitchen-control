import { Link, useLocation } from "wouter";
import { ChefHat, ClipboardList, History, Package } from "lucide-react";

const NAV = [
  { href: "/",          label: "Ventas",   icon: ClipboardList },
  { href: "/historial", label: "Historial", icon: History },
  { href: "/stock",     label: "Control de Stock", icon: Package },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <header className="sticky top-0 z-10 bg-card border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <ChefHat className="w-5 h-5" />
            <span className="font-bold text-lg tracking-tight">KITCHEN CONTROL</span>
          </div>
          <nav className="flex items-center gap-1 bg-muted p-1 rounded-md">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = location === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-sm transition-colors ${
                    active
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}

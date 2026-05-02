import { Link, useLocation } from "wouter";
import { ClipboardList, Calculator, ChefHat } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <header className="sticky top-0 z-10 bg-card border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <ChefHat className="w-6 h-6" />
            <span className="font-bold text-xl tracking-tight">KITCHEN CONTROL</span>
          </div>
          <nav className="flex items-center gap-1 bg-muted p-1 rounded-md">
            <Link 
              href="/" 
              className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors ${
                location === "/" 
                  ? "bg-card text-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4" />
                Registro de Ventas
              </div>
            </Link>
            <Link 
              href="/inventory" 
              className={`px-4 py-2 text-sm font-medium rounded-sm transition-colors ${
                location === "/inventory" 
                  ? "bg-card text-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                Reporte de Inventario
              </div>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

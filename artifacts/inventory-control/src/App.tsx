import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { InventoryStateProvider } from "@/hooks/use-inventory-state";
import { Layout } from "@/components/layout";
import MainPage from "@/pages/main";
import HistoryPage from "@/pages/history";
import StockPage from "@/pages/stock";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={MainPage} />
        <Route path="/historial" component={HistoryPage} />
        <Route path="/stock" component={StockPage} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <InventoryStateProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </InventoryStateProvider>
    </QueryClientProvider>
  );
}

export default App;

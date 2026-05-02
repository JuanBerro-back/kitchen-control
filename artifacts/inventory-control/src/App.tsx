import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { InventoryStateProvider } from "@/hooks/use-inventory-state";
import { Layout } from "@/components/layout";
import MainPage from "@/pages/main";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <InventoryStateProvider>
        <TooltipProvider>
          <Layout>
            <MainPage />
          </Layout>
          <Toaster />
        </TooltipProvider>
      </InventoryStateProvider>
    </QueryClientProvider>
  );
}

export default App;

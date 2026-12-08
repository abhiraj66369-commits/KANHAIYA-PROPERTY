import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppRouter } from "./routes/AppRouter";
import { useAuthBootstrap } from "./hooks/useAuthBootstrap";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

function AuthBootstrapper() {
  useAuthBootstrap();
  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthBootstrapper />
      <AppRouter />
    </QueryClientProvider>
  );
}

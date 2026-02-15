import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SpellCalculatorPage } from './pages/SpellCalculatorPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col">
        <SpellCalculatorPage />
      </div>
    </QueryClientProvider>
  );
}

export default App;

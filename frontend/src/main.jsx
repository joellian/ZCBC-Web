import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Church content changes rarely; don't refetch on every mount.
      staleTime: 5 * 60 * 1000,
      // One more try after a network or server problem. Not after a 4xx, such as
      // "forbidden": the answer would be the same, only a second later.
      retry: (failures, error) =>
        failures < 1 && !(error.status >= 400 && error.status < 500),
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);

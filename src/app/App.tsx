import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';

import { RootNavigator } from './RootNavigator';
import { SessionProvider } from '@contexts/SessionContext';
import { queryClient } from '@shared/lib/queryClient';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <RootNavigator />
        <StatusBar style="auto" />
      </SessionProvider>
    </QueryClientProvider>
  );
}

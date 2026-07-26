import { NavigationContainer } from '@react-navigation/native';

import { AuthStack } from './AuthStack';
import { ManagerStackNavigator } from '@features/manager/navigation/ManagerStackNavigator';
import { VisitorTabNavigator } from '@features/visitor/navigation/VisitorTabNavigator';
import { WorkerStackNavigator } from '@features/worker/navigation/WorkerStackNavigator';
import { useSession } from '@contexts/SessionContext';
import { LoadingState } from '@shared/components/LoadingState';

export function RootNavigator() {
  const { session, profile, isResolvingSession, isResolvingProfile } = useSession();

  if (isResolvingSession || (session && isResolvingProfile)) {
    return <LoadingState message="Loading Turn…" />;
  }

  return (
    <NavigationContainer>
      {!session || !profile ? (
        <AuthStack />
      ) : profile.role === 'worker' ? (
        <WorkerStackNavigator />
      ) : profile.role === 'manager' ? (
        <ManagerStackNavigator />
      ) : (
        <VisitorTabNavigator />
      )}
    </NavigationContainer>
  );
}

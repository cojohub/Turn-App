import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginLandingScreen } from '@features/auth/screens/LoginLandingScreen';
import { ManagerSignInScreen } from '@features/auth/screens/ManagerSignInScreen';
import { VisitorSignInScreen } from '@features/auth/screens/VisitorSignInScreen';
import { VisitorSignUpScreen } from '@features/auth/screens/VisitorSignUpScreen';
import { WorkerSignInScreen } from '@features/auth/screens/WorkerSignInScreen';
import type { AuthStackParamList } from '@features/auth/navigation/types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerBackTitle: 'Back' }}>
      <Stack.Screen name="LoginLanding" component={LoginLandingScreen} options={{ headerShown: false }} />
      <Stack.Screen name="VisitorSignIn" component={VisitorSignInScreen} options={{ title: 'Sign In' }} />
      <Stack.Screen name="VisitorSignUp" component={VisitorSignUpScreen} options={{ title: 'Create Account' }} />
      <Stack.Screen name="WorkerSignIn" component={WorkerSignInScreen} options={{ title: 'Worker Sign In' }} />
      <Stack.Screen name="ManagerSignIn" component={ManagerSignInScreen} options={{ title: 'Manager Sign In' }} />
    </Stack.Navigator>
  );
}

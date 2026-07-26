import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ManagerHomeScreen } from '@features/manager/screens/ManagerHomeScreen';

export type ManagerStackParamList = {
  ManagerHome: undefined;
};

const Stack = createNativeStackNavigator<ManagerStackParamList>();

export function ManagerStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ManagerHome" component={ManagerHomeScreen} options={{ title: 'Dashboard' }} />
    </Stack.Navigator>
  );
}

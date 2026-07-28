import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AttractionsStackNavigator } from '@features/visitor/navigation/AttractionsStackNavigator';

export type VisitorTabParamList = {
  Attractions: undefined;
};

const Tab = createBottomTabNavigator<VisitorTabParamList>();

// Single tab for Phase 1. Future phases (Map, Food & Shops, AI Assist) add tabs here.
export function VisitorTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Attractions" component={AttractionsStackNavigator} />
    </Tab.Navigator>
  );
}

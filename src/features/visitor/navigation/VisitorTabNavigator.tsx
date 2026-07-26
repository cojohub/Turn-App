import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AttractionListScreen } from '@features/visitor/screens/AttractionListScreen';

export type VisitorTabParamList = {
  Attractions: undefined;
};

const Tab = createBottomTabNavigator<VisitorTabParamList>();

// Single tab for Phase 1. Future phases (Map, Food & Shops, AI Assist) add tabs here.
export function VisitorTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Attractions" component={AttractionListScreen} />
    </Tab.Navigator>
  );
}

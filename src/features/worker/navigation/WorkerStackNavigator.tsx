import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { WorkerAttractionListScreen } from '@features/worker/screens/WorkerAttractionListScreen';

export type WorkerStackParamList = {
  WorkerAttractionList: undefined;
};

const Stack = createNativeStackNavigator<WorkerStackParamList>();

export function WorkerStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="WorkerAttractionList"
        component={WorkerAttractionListScreen}
        options={{ title: 'Attractions' }}
      />
    </Stack.Navigator>
  );
}

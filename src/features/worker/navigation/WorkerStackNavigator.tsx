import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AttractionManageScreen } from '@features/worker/screens/AttractionManageScreen';
import { WorkerAttractionListScreen } from '@features/worker/screens/WorkerAttractionListScreen';
import type { WorkerStackParamList } from '@features/worker/navigation/types';

const Stack = createNativeStackNavigator<WorkerStackParamList>();

export function WorkerStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="WorkerAttractionList"
        component={WorkerAttractionListScreen}
        options={{ title: 'Attractions' }}
      />
      <Stack.Screen name="AttractionManage" component={AttractionManageScreen} options={{ title: 'Manage' }} />
    </Stack.Navigator>
  );
}

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AttractionListScreen } from '@features/visitor/screens/AttractionListScreen';
import { QueueTicketScreen } from '@features/visitor/screens/QueueTicketScreen';
import type { AttractionsStackParamList } from '@features/visitor/navigation/types';

const Stack = createNativeStackNavigator<AttractionsStackParamList>();

export function AttractionsStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="AttractionList" component={AttractionListScreen} options={{ title: 'Attractions' }} />
      <Stack.Screen name="QueueTicket" component={QueueTicketScreen} options={{ title: 'Your Ticket' }} />
    </Stack.Navigator>
  );
}

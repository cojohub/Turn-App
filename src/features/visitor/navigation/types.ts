import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AttractionsStackParamList = {
  AttractionList: undefined;
  QueueTicket: { attractionId: string; attractionName: string };
};

export type AttractionsStackNavigationProp<RouteName extends keyof AttractionsStackParamList> =
  NativeStackNavigationProp<AttractionsStackParamList, RouteName>;

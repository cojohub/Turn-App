import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type WorkerStackParamList = {
  WorkerAttractionList: undefined;
  AttractionManage: { attractionId: string };
};

export type WorkerStackNavigationProp<RouteName extends keyof WorkerStackParamList> = NativeStackNavigationProp<
  WorkerStackParamList,
  RouteName
>;

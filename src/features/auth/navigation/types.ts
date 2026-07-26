import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  LoginLanding: undefined;
  VisitorSignIn: undefined;
  VisitorSignUp: undefined;
  WorkerSignIn: undefined;
  ManagerSignIn: undefined;
};

export type AuthStackNavigationProp<RouteName extends keyof AuthStackParamList> = NativeStackNavigationProp<
  AuthStackParamList,
  RouteName
>;

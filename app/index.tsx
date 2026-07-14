import { Redirect } from "expo-router";
import { useAuth } from "../contexts/AuthContext";
import { View, ActivityIndicator } from "react-native";

export default function Index() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Show loading spinner while checking stored auth
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F9FAFB" }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (isAuthenticated) {
    const needsOnboarding = user && (
      (user.role === "student" && !user.student) ||
      (user.role === "lecturer" && !user.lecturer)
    );

    if (needsOnboarding) {
      return <Redirect href="/(auth)/onboarding" />;
    }

    return <Redirect href="/(tabs)/dashboard" />;
  }

  return <Redirect href="/(auth)/login" />;
}

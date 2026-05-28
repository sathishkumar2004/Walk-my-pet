import { Stack, useRouter } from "expo-router";
import { auth } from "../config/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { UserProvider } from "../context/UserContext";
import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function RootLayout() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/(tabs)/home"); // signed‑in → main tabs
      } else {
        router.replace("/login"); // not signed‑in → login screen
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <UserProvider>
        <SafeAreaProvider>
          <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" />
          </SafeAreaView>
        </SafeAreaProvider>
      </UserProvider>
    );
  }

  return (
    <UserProvider>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </UserProvider>
  );
}

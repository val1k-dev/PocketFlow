import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet } from "react-native";

import { AnimatedPressable } from "@/components/animated-pressable";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppData } from "@/data/app-data";

export default function IndexScreen() {
  const { data, isLoading, loadError, retryLoad } = useAppData();

  if (isLoading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator size="large" color="#1578E8" />
      </ThemedView>
    );
  }

  if (loadError) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText style={styles.errorTitle}>
          Unable to open the app
        </ThemedText>
        <ThemedText style={styles.errorMessage}>{loadError}</ThemedText>
        <AnimatedPressable style={styles.button} onPress={retryLoad}>
          <ThemedText style={styles.buttonText}>Try again</ThemedText>
        </AnimatedPressable>
      </ThemedView>
    );
  }

  return <Redirect href={data ? "/(tabs)/home" : "/welcome"} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 12,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  errorMessage: {
    color: "#9299A5",
    textAlign: "center",
  },
  button: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: "#1578E8",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});

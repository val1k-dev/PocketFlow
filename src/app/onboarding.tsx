import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AnimatedPressable } from "@/components/animated-pressable";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppData } from "@/data/app-data";
import { useTheme } from "@/hooks/use-theme";

function parseAmount(value: string) {
  return Number(value.trim().replace(",", "."));
}

export default function OnboardingScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { completeSetup } = useAppData();
  const [name, setName] = useState("");
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const finishSetup = async () => {
    const monthlyIncome = parseAmount(income);
    const monthlyExpenses = parseAmount(expenses);

    if (
      !name.trim() ||
      income.trim() === "" ||
      expenses.trim() === "" ||
      !Number.isFinite(monthlyIncome) ||
      !Number.isFinite(monthlyExpenses) ||
      monthlyIncome < 0 ||
      monthlyExpenses < 0
    ) {
      Alert.alert(
        "Check your details",
        "Enter your name and valid income and expense amounts. Enter 0 for a zero amount.",
      );
      return;
    }

    setIsSaving(true);
    try {
      await completeSetup(name, monthlyIncome, monthlyExpenses);
      router.replace("/(tabs)/home");
    } catch (error) {
      Alert.alert(
        "Couldn't save",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.keyboard}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <SymbolView
                  name="chart.pie.fill"
                  size={23}
                  tintColor="#FFFFFF"
                />
              </View>
              <ThemedText style={styles.brandName}>PocketFlow</ThemedText>
            </View>

            <ThemedText style={styles.title}>
              Start with your finances
            </ThemedText>
            <ThemedText
              style={[styles.subtitle, { color: theme.textSecondary }]}
            >
              Your data stays on this device. Monthly income repeats
              automatically, and required expenses are added to your
              transactions each month.
            </ThemedText>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Your name</ThemedText>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="next"
                style={[
                  styles.input,
                  { backgroundColor: theme.input, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Monthly income</ThemedText>
              <TextInput
                value={income}
                onChangeText={setIncome}
                placeholder="0"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                returnKeyType="next"
                style={[
                  styles.input,
                  { backgroundColor: theme.input, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>
                Required monthly expenses
              </ThemedText>
              <TextInput
                value={expenses}
                onChangeText={setExpenses}
                placeholder="0"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={finishSetup}
                style={[
                  styles.input,
                  { backgroundColor: theme.input, color: theme.text },
                ]}
              />
            </View>

            <AnimatedPressable
              style={[styles.button, isSaving && styles.buttonDisabled]}
              onPress={finishSetup}
              disabled={isSaving}
            >
              <ThemedText style={styles.buttonText}>
                {isSaving ? "Saving..." : "Continue"}
              </ThemedText>
              {!isSaving && (
                <SymbolView name="arrow.right" size={17} tintColor="#FFFFFF" />
              )}
            </AnimatedPressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 25,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 32,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 46,
  },
  brandIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#1578E8",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 19,
    fontWeight: "800",
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    marginTop: 10,
    marginBottom: 30,
    fontSize: 14,
    lineHeight: 21,
    color: "#9299A5",
  },
  field: {
    gap: 9,
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    height: 55,
    borderRadius: 15,
    backgroundColor: "#9299A515",
    paddingHorizontal: 16,
    color: "#1578E8",
    fontSize: 15,
  },
  button: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#1578E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});

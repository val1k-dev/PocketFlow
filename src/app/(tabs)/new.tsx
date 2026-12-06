import { useLocalSearchParams, useRouter } from "expo-router";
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

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AnimatedPressable } from "@/components/animated-pressable";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import {
  getAvailableToSpend,
  getLocalDate,
  getPostingDate,
  useAppData,
  type TransactionType,
} from "@/data/app-data";
import {
  expenseCategories,
  incomeCategories,
} from "@/data/transaction-categories";
import { useTheme } from "@/hooks/use-theme";

function parseAmount(value: string) {
  return Number(value.trim().replace(",", "."));
}

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function NewScreen() {
  const router = useRouter();
  const { mode: requestedMode } = useLocalSearchParams<{ mode?: string }>();
  const theme = useTheme();
  const { data, addTransaction, reserveMoney } = useAppData();
  const [mode, setMode] = useState<TransactionType | "reservation">(
    requestedMode === "reservation" ? "reservation" : "expense",
  );
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(expenseCategories[0].name);
  const [isSaving, setIsSaving] = useState(false);

  const availableCategories =
    mode === "income" ? incomeCategories : expenseCategories;
  const currency = data?.currency ?? "EUR";
  const availableToSpend = data ? getAvailableToSpend(data) : 0;

  const changeMode = (nextMode: TransactionType | "reservation") => {
    setMode(nextMode);
    setCategory(
      nextMode === "income"
        ? incomeCategories[0].name
        : expenseCategories[0].name,
    );
  };

  const saveTransaction = async () => {
    const numericAmount = parseAmount(amount);
    if (
      !title.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      Alert.alert(
        "Check your details",
        "Enter a name and an amount greater than zero.",
      );
      return;
    }
    if (mode !== "income" && numericAmount > availableToSpend) {
      Alert.alert(
        mode === "reservation"
          ? "Not enough available balance to reserve"
          : "Expense exceeds available balance",
        `You can use up to ${formatMoney(availableToSpend, currency)}. Release a reservation or add income to increase this amount.`,
      );
      return;
    }

    setIsSaving(true);
    try {
      if (mode === "reservation") {
        await reserveMoney({
          title: title.trim(),
          amount: numericAmount,
          category,
        });
      } else {
        await addTransaction({
          title: title.trim(),
          amount: numericAmount,
          type: mode,
          category,
          date: data ? getPostingDate(data) : getLocalDate(),
        });
      }
      router.replace("/(tabs)/spendings");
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
            <View style={styles.header}>
              <ThemedText style={styles.title}>New transaction</ThemedText>
              <ThemedText
                style={[styles.subtitle, { color: theme.textSecondary }]}
              >
                This entry will be saved on this device
              </ThemedText>
            </View>

            <View
              style={[
                styles.typeSelector,
                { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              {(["expense", "income", "reservation"] as const).map((item) => {
                const active = item === mode;
                return (
                  <AnimatedPressable
                    key={item}
                    style={[
                      styles.typeButton,
                      active && styles.typeButtonActive,
                      active &&
                        item === "income" &&
                        styles.typeButtonIncomeActive,
                      active && {
                        backgroundColor:
                          item === "expense"
                            ? theme.dangerBackground
                            : item === "income"
                              ? theme.successBackground
                              : theme.accent,
                      },
                    ]}
                    onPress={() => changeMode(item)}
                  >
                    <ThemedText
                      style={[
                        styles.typeButtonText,
                        active && styles.typeButtonTextActive,
                        !active && { color: theme.textSecondary },
                        active &&
                          item === "reservation" && {
                            color: theme.background,
                          },
                      ]}
                    >
                      {item === "expense"
                        ? "Expense"
                        : item === "income"
                          ? "Income"
                          : "Reserve"}
                    </ThemedText>
                  </AnimatedPressable>
                );
              })}
            </View>

            <View
              style={[
                styles.availability,
                { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              <ThemedText
                style={[
                  styles.availabilityLabel,
                  { color: theme.textSecondary },
                ]}
              >
                {mode === "reservation"
                  ? "Available to reserve"
                  : "Available to spend"}
              </ThemedText>
              <ThemedText style={styles.availabilityAmount}>
                {formatMoney(availableToSpend, currency)}
              </ThemedText>
              {mode === "reservation" && (
                <ThemedText
                  style={[
                    styles.availabilityHint,
                    { color: theme.textSecondary },
                  ]}
                >
                  Reserved money stays in your balance but cannot be spent
                  elsewhere.
                </ThemedText>
              )}
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Name</ThemedText>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder={
                  mode === "income"
                    ? "e.g. Salary"
                    : mode === "reservation"
                      ? "e.g. Flowers"
                      : "e.g. Groceries"
                }
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  { backgroundColor: theme.input, color: theme.text },
                ]}
                returnKeyType="next"
                maxLength={70}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Amount</ThemedText>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0,00"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  { backgroundColor: theme.input, color: theme.text },
                ]}
                returnKeyType="done"
                onSubmitEditing={saveTransaction}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Category</ThemedText>
              <View style={styles.categoryGrid}>
                {availableCategories.map((item) => {
                  const active = item.name === category;
                  return (
                    <AnimatedPressable
                      key={item.name}
                      style={[
                        styles.categoryButton,
                        active && styles.categoryButtonActive,
                        {
                          backgroundColor: active
                            ? theme.accent
                            : theme.surfaceSecondary,
                        },
                      ]}
                      onPress={() => setCategory(item.name)}
                    >
                      <SymbolView
                        name={item.icon}
                        size={15}
                        tintColor={active ? theme.background : item.color}
                      />
                      <ThemedText
                        style={[
                          styles.categoryButtonText,
                          active && styles.categoryButtonTextActive,
                          !active && { color: theme.textSecondary },
                          active && { color: theme.background },
                        ]}
                      >
                        {item.name}
                      </ThemedText>
                    </AnimatedPressable>
                  );
                })}
              </View>
            </View>

            <AnimatedPressable
              style={[styles.saveButton, isSaving && styles.disabledButton]}
              onPress={saveTransaction}
              disabled={isSaving}
            >
              <ThemedText style={styles.saveButtonText}>
                {isSaving
                  ? "Saving..."
                  : mode === "reservation"
                    ? "Reserve money"
                    : "Save transaction"}
              </ThemedText>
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
    alignSelf: "center",
    width: "100%",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingTop: 16,
    paddingBottom: 30,
    gap: 20,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: "#9299A5",
    fontSize: 13,
  },
  typeSelector: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 15,
    backgroundColor: "#88888812",
  },
  availability: {
    gap: 4,
    padding: 14,
    borderRadius: 15,
  },
  availabilityLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  availabilityAmount: {
    fontSize: 20,
    fontWeight: "800",
  },
  availabilityHint: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
  },
  typeButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
  },
  typeButtonActive: {
    backgroundColor: "#E05252",
  },
  typeButtonIncomeActive: {
    backgroundColor: "#20A66A",
  },
  typeButtonText: {
    color: "#9299A5",
    fontSize: 14,
    fontWeight: "600",
  },
  typeButtonTextActive: {
    color: "#FFFFFF",
  },
  field: {
    gap: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
  },
  input: {
    height: 54,
    borderRadius: 15,
    backgroundColor: "#88888812",
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#17181B",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  categoryButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: "#88888812",
  },
  categoryButtonActive: {
    backgroundColor: "#1578E8",
  },
  categoryButtonText: {
    color: "#5F6570",
    fontSize: 12,
    fontWeight: "600",
  },
  categoryButtonTextActive: {
    color: "#FFFFFF",
  },
  saveButton: {
    height: 54,
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: "#1578E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  disabledButton: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AnimatedPressable } from "@/components/animated-pressable";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { getLocalDate, useAppData } from "@/data/app-data";
import { useTheme } from "@/hooks/use-theme";

const currencies = [
  { code: "EUR", name: "Euro (€)" },
  { code: "USD", name: "US Dollar ($)" },
  { code: "GBP", name: "British Pound (£)" },
  { code: "UAH", name: "Ukrainian Hryvnia (₴)" },
  { code: "PLN", name: "Polish Zloty (zł)" },
  { code: "SEK", name: "Swedish Krona (kr)" },
  { code: "NOK", name: "Norwegian Krone (kr)" },
  { code: "DKK", name: "Danish Krone (kr)" },
  { code: "CHF", name: "Swiss Franc (CHF)" },
  { code: "CAD", name: "Canadian Dollar (CA$)" },
  { code: "AUD", name: "Australian Dollar (A$)" },
];

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const {
    data,
    updateName,
    updateCurrency,
    updateMonthlyIncome,
    updateMonthlyRequiredExpenses,
    updatePostingMonth,
    resetApp,
  } = useAppData();
  const [name, setName] = useState(data?.name ?? "");
  const [requiredExpensesDraft, setRequiredExpensesDraft] = useState<
    string | null
  >(null);
  const [monthlyIncomeDraft, setMonthlyIncomeDraft] = useState<string | null>(
    null,
  );
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);
  const [postingMonthModalVisible, setPostingMonthModalVisible] =
    useState(false);
  const [postingMonthPickerDate, setPostingMonthPickerDate] = useState(
    () => new Date(),
  );
  const [isResetting, setIsResetting] = useState(false);
  const currency =
    currencies.find((item) => item.code === data?.currency) ?? currencies[0];

  const requiredExpensesValue =
    requiredExpensesDraft ??
    String(data?.monthlyRequiredExpenses ?? data?.monthlyExpenseBudget ?? 0);
  const monthlyIncomeValue =
    monthlyIncomeDraft ?? String(data?.monthlyIncome ?? 0);
  const postingMonthLabel = data?.postingMonthOverride
    ? `${monthNames[Number(data.postingMonthOverride.slice(5, 7)) - 1]} ${data.postingMonthOverride.slice(0, 4)}`
    : "Current month";
  const pickerMonthKey = `${postingMonthPickerDate.getFullYear()}-${String(
    postingMonthPickerDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  const saveName = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Enter your profile name.");
      return;
    }
    if (name.trim() === data?.name) return;

    try {
      await updateName(name);
    } catch (error) {
      Alert.alert(
        "Couldn't save",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const saveMonthlyIncome = async () => {
    const amount =
      monthlyIncomeValue.trim() === ""
        ? Number.NaN
        : Number(monthlyIncomeValue.trim().replace(",", "."));
    if (!Number.isFinite(amount) || amount < 0) {
      Alert.alert(
        "Invalid monthly income",
        "Enter a valid amount. Use 0 to pause monthly income.",
      );
      return;
    }

    try {
      await updateMonthlyIncome(amount);
    } catch (error) {
      Alert.alert(
        "Couldn't save",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const selectCurrency = async (code: string) => {
    try {
      await updateCurrency(code);
      setCurrencyModalVisible(false);
    } catch (error) {
      Alert.alert(
        "Couldn't save",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const openPostingMonthPicker = () => {
    const monthKey = data?.postingMonthOverride ?? getLocalDate().slice(0, 7);
    const [year, month] = monthKey.split("-").map(Number);
    setPostingMonthPickerDate(new Date(year, month - 1, 1, 12));
    setPostingMonthModalVisible(true);
  };

  const savePostingMonth = async (monthKey: string | null) => {
    try {
      await updatePostingMonth(monthKey);
      setPostingMonthModalVisible(false);
    } catch (error) {
      Alert.alert(
        "Couldn't save",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const saveRequiredExpenses = async () => {
    const amount =
      requiredExpensesValue.trim() === ""
        ? Number.NaN
        : Number(requiredExpensesValue.trim().replace(",", "."));
    if (!Number.isFinite(amount) || amount < 0) {
      Alert.alert(
        "Invalid monthly expenses",
        "Enter a valid amount. Use 0 if you don't have required monthly expenses.",
      );
      return;
    }

    try {
      await updateMonthlyRequiredExpenses(amount);
    } catch (error) {
      Alert.alert(
        "Couldn't save",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const resetAllData = async () => {
    setIsResetting(true);
    try {
      await resetApp();
      router.replace("/welcome");
    } catch (error) {
      setIsResetting(false);
      Alert.alert(
        "Couldn't reset app data",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const confirmReset = () => {
    Alert.alert(
      "Reset all app data?",
      "This permanently deletes your profile, monthly commitments, reservations, and all transactions from this device.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete everything",
          style: "destructive",
          onPress: () => void resetAllData(),
        },
      ],
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <ThemedText style={styles.title}>Settings</ThemedText>
            <ThemedText
              style={[styles.subtitle, { color: theme.textSecondary }]}
            >
              Your data is stored locally on this device
            </ThemedText>
          </View>

          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            PROFILE
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.surface }]}>
            <View style={styles.profileHeader}>
              <View
                style={[
                  styles.profileIcon,
                  { backgroundColor: theme.accentSubtle },
                ]}
              >
                <SymbolView
                  name="person.fill"
                  size={20}
                  tintColor={theme.accent}
                />
              </View>
              <View style={styles.profileCopy}>
                <ThemedText style={styles.rowTitle}>Profile name</ThemedText>
                <ThemedText
                  style={[
                    styles.rowSubtitle,
                    { color: theme.textSecondary },
                  ]}
                >
                  {data?.name}
                </ThemedText>
              </View>
            </View>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="words"
              style={[
                styles.input,
                { backgroundColor: theme.input, color: theme.text },
              ]}
              returnKeyType="done"
              onEndEditing={() => void saveName()}
            />
          </View>

          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            MONTHLY INCOME
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.surface }]}>
            <ThemedText style={styles.rowTitle}>Monthly income</ThemedText>
            <ThemedText
              style={[styles.rowSubtitle, { color: theme.textSecondary }]}
            >
              Created automatically each month. Set to 0 to pause monthly
              entries.
            </ThemedText>
            <TextInput
              value={monthlyIncomeValue}
              onChangeText={setMonthlyIncomeDraft}
              placeholder="0"
              placeholderTextColor={theme.textSecondary}
              keyboardType="decimal-pad"
              style={[
                styles.input,
                { backgroundColor: theme.input, color: theme.text },
              ]}
              returnKeyType="done"
              onEndEditing={() => void saveMonthlyIncome()}
            />
          </View>

          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            MONTHLY COMMITMENTS
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.surface }]}>
            <ThemedText style={styles.rowTitle}>
              Mandatory monthly expenses
            </ThemedText>
            <ThemedText
              style={[styles.rowSubtitle, { color: theme.textSecondary }]}
            >
              Set aside for rent, bills, and other essentials ({currency.code})
            </ThemedText>
            <TextInput
              value={requiredExpensesValue}
              onChangeText={setRequiredExpensesDraft}
              placeholder="0"
              placeholderTextColor={theme.textSecondary}
              keyboardType="decimal-pad"
              style={[
                styles.input,
                { backgroundColor: theme.input, color: theme.text },
              ]}
              returnKeyType="done"
              onEndEditing={() => void saveRequiredExpenses()}
            />
            <ThemedText
              style={[styles.rowSubtitle, { color: theme.textSecondary }]}
            >
              Automatically added as a regular expense for each month,
              including upcoming months.
            </ThemedText>
          </View>

          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            TRANSACTION MONTH
          </ThemedText>
          <AnimatedPressable
            style={[styles.currencyRow, { backgroundColor: theme.surface }]}
            onPress={openPostingMonthPicker}
            accessibilityRole="button"
          >
            <View
              style={[
                styles.currencyIcon,
                { backgroundColor: theme.accentSubtle },
              ]}
            >
              <SymbolView
                name="calendar"
                size={20}
                tintColor={theme.accent}
              />
            </View>
            <View style={styles.currencyInfo}>
              <ThemedText style={styles.rowTitle}>Entry month</ThemedText>
              <ThemedText
                style={[styles.rowSubtitle, { color: theme.textSecondary }]}
              >
                {postingMonthLabel}
              </ThemedText>
            </View>
            <SymbolView
              name="chevron.right"
              size={13}
              tintColor={theme.textSecondary}
            />
          </AnimatedPressable>
          <ThemedText
            style={[styles.rowSubtitle, { color: theme.textSecondary }]}
          >
            New entries, including monthly income and expenses, use this month.
            Existing entries stay where they are.
          </ThemedText>

          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            PREFERENCES
          </ThemedText>
          <AnimatedPressable
            style={[styles.currencyRow, { backgroundColor: theme.surface }]}
            onPress={() => setCurrencyModalVisible(true)}
          >
            <View
              style={[
                styles.currencyIcon,
                { backgroundColor: theme.accentSubtle },
              ]}
            >
              <SymbolView
                name="dollarsign.circle.fill"
                size={21}
                tintColor={theme.accent}
              />
            </View>
            <View style={styles.currencyInfo}>
              <ThemedText style={styles.rowTitle}>Currency</ThemedText>
              <ThemedText
                style={[styles.rowSubtitle, { color: theme.textSecondary }]}
              >
                {currency.name}
              </ThemedText>
            </View>
            <ThemedText
              style={[styles.currencyCode, { color: theme.accent }]}
            >
              {currency.code}
            </ThemedText>
            <SymbolView
              name="chevron.right"
              size={13}
              tintColor={theme.textSecondary}
            />
          </AnimatedPressable>

          <View style={[styles.note, { backgroundColor: theme.surface }]}>
            <SymbolView
              name="iphone.and.arrow.forward"
              size={17}
              tintColor={theme.textSecondary}
            />
            <ThemedText
              style={[styles.noteText, { color: theme.textSecondary }]}
            >
              No account or cloud sync is used. Local data may be lost if the app
              is deleted.
            </ThemedText>
          </View>

          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            DATA
          </ThemedText>
          <ThemedText
            style={[styles.noteText, { color: theme.textSecondary }]}
          >
            Resetting removes your profile, monthly commitments, reservations,
            and transactions from this device.
          </ThemedText>
          <AnimatedPressable
            style={[
              styles.resetButton,
              { backgroundColor: theme.dangerBackground },
              isResetting && styles.disabledButton,
            ]}
            onPress={confirmReset}
            disabled={isResetting}
            hitSlop={8}
          >
            <SymbolView name="trash" size={17} tintColor="#FFFFFF" />
            <ThemedText style={styles.saveButtonText}>
              {isResetting ? "Resetting..." : "Reset all app data"}
            </ThemedText>
          </AnimatedPressable>

          <ThemedText
            style={[styles.footer, { color: theme.textSecondary }]}
          >
            MoneyManager · Version 1.0.0
          </ThemedText>
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={currencyModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCurrencyModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setCurrencyModalVisible(false)}
        >
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>Choose currency</ThemedText>
              <AnimatedPressable onPress={() => setCurrencyModalVisible(false)}>
                <SymbolView
                  name="xmark"
                  size={17}
                  tintColor={theme.textSecondary}
                />
              </AnimatedPressable>
            </View>
            {currencies.map((item) => (
              <AnimatedPressable
                key={item.code}
                style={[
                  styles.currencyOption,
                  { borderTopColor: theme.border },
                ]}
                onPress={() => selectCurrency(item.code)}
              >
                <View>
                  <ThemedText style={styles.rowTitle}>{item.code}</ThemedText>
                  <ThemedText
                    style={[
                      styles.rowSubtitle,
                      { color: theme.textSecondary },
                    ]}
                  >
                    {item.name}
                  </ThemedText>
                </View>
                {item.code === currency.code && (
                  <SymbolView
                    name="checkmark"
                    size={16}
                    tintColor={theme.accent}
                  />
                )}
              </AnimatedPressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={postingMonthModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPostingMonthModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setPostingMonthModalVisible(false)}
        >
          <View
            style={[
              styles.modalCard,
              styles.monthPickerCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>
                Choose entry month
              </ThemedText>
              <AnimatedPressable
                onPress={() => setPostingMonthModalVisible(false)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close month picker"
              >
                <SymbolView
                  name="xmark"
                  size={17}
                  tintColor={theme.textSecondary}
                />
              </AnimatedPressable>
            </View>
            <ThemedText
              style={[
                styles.monthPickerSubtitle,
                { color: theme.textSecondary },
              ]}
            >
              New transactions will be dated on the first of the selected month.
            </ThemedText>
            <View style={styles.yearPicker}>
              <AnimatedPressable
                style={styles.yearArrow}
                onPress={() =>
                  setPostingMonthPickerDate(
                    (date) =>
                      new Date(date.getFullYear() - 1, date.getMonth(), 1, 12),
                  )
                }
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Previous year"
              >
                <SymbolView
                  name="chevron.left"
                  size={15}
                  tintColor={theme.textSecondary}
                />
              </AnimatedPressable>
              <ThemedText style={styles.yearLabel}>
                {postingMonthPickerDate.getFullYear()}
              </ThemedText>
              <AnimatedPressable
                style={styles.yearArrow}
                onPress={() =>
                  setPostingMonthPickerDate(
                    (date) =>
                      new Date(date.getFullYear() + 1, date.getMonth(), 1, 12),
                  )
                }
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Next year"
              >
                <SymbolView
                  name="chevron.right"
                  size={15}
                  tintColor={theme.textSecondary}
                />
              </AnimatedPressable>
            </View>
            <View style={styles.monthOptionsGrid}>
              {monthNames.map((monthName, index) => {
                const monthKey = `${postingMonthPickerDate.getFullYear()}-${String(
                  index + 1,
                ).padStart(2, "0")}`;
                const isSelected = monthKey === pickerMonthKey;
                return (
                  <AnimatedPressable
                    key={monthName}
                    style={[
                      styles.monthOption,
                      {
                        backgroundColor: isSelected
                          ? theme.accent
                          : theme.input,
                        borderColor: isSelected ? theme.accent : theme.border,
                      },
                    ]}
                    onPress={() => void savePostingMonth(monthKey)}
                    accessibilityRole="button"
                    accessibilityLabel={`${monthName} ${postingMonthPickerDate.getFullYear()}`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <ThemedText
                      style={[
                        styles.monthOptionText,
                        { color: isSelected ? theme.background : theme.text },
                      ]}
                    >
                      {monthName.slice(0, 3)}
                    </ThemedText>
                  </AnimatedPressable>
                );
              })}
            </View>
            <AnimatedPressable
              style={[
                styles.currentMonthButton,
                { backgroundColor: theme.accentSubtle },
              ]}
              onPress={() => void savePostingMonth(null)}
              accessibilityRole="button"
            >
              <ThemedText
                style={[styles.currentMonthText, { color: theme.accent }]}
              >
                Use current month
              </ThemedText>
            </AnimatedPressable>
          </View>
        </Pressable>
      </Modal>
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
  content: {
    flexGrow: 1,
    paddingTop: 12,
    paddingBottom: BottomTabInset + 24,
    gap: 12,
  },
  header: {
    gap: 4,
    marginBottom: 15,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
  },
  subtitle: {
    color: "#9299A5",
    fontSize: 13,
  },
  sectionTitle: {
    marginTop: 6,
    marginLeft: 4,
    marginBottom: 1,
    color: "#9299A5",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  card: {
    padding: 15,
    gap: 13,
    borderRadius: 18,
    backgroundColor: "#8888880D",
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  profileIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1578E818",
  },
  profileCopy: {
    gap: 3,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  rowSubtitle: {
    color: "#9299A5",
    fontSize: 12,
  },
  input: {
    height: 49,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "#88888812",
    color: "#17181B",
    fontSize: 14,
  },
  disabledButton: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  currencyRow: {
    minHeight: 72,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    backgroundColor: "#8888880D",
  },
  currencyIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1578E818",
  },
  currencyInfo: {
    flex: 1,
    gap: 4,
  },
  currencyCode: {
    color: "#1578E8",
    fontSize: 13,
    fontWeight: "700",
  },
  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 9,
    padding: 14,
    borderRadius: 15,
    backgroundColor: "#8888880D",
  },
  noteText: {
    flex: 1,
    color: "#9299A5",
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    paddingTop: 14,
    color: "#9299A5",
    fontSize: 11,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: 22,
    backgroundColor: "#00000066",
  },
  modalCard: {
    maxHeight: "85%",
    padding: 17,
    borderRadius: 20,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  monthPickerCard: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 380,
  },
  monthPickerSubtitle: {
    marginBottom: 8,
    fontSize: 12,
    lineHeight: 18,
  },
  yearPicker: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  yearArrow: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  yearLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
  monthOptionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
  },
  monthOption: {
    width: "31%",
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 13,
  },
  monthOptionText: {
    fontSize: 13,
    fontWeight: "600",
  },
  currentMonthButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    borderRadius: 13,
  },
  currentMonthText: {
    fontSize: 13,
    fontWeight: "700",
  },
  currencyOption: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E8E9ED",
  },
  resetButton: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderRadius: 15,
    paddingHorizontal: 15,
  },
});

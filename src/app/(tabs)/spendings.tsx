import { useRouter } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";

type Transaction = {
  id: number;
  title: string;
  subtitle: string;
  amount: number;
  type: "expense" | "income";
  category: string;
  date: string;
  icon: SFSymbol;
  color: string;
};

const initialTransactions: Transaction[] = [
  {
    id: 1,
    title: "McDonald's",
    subtitle: "Food",
    amount: 12.5,
    type: "expense",
    category: "Food",
    date: "2026-12-04",
    icon: "fork.knife",
    color: "#F59E0B",
  },
  {
    id: 2,
    title: "Salary",
    subtitle: "Work",
    amount: 1250,
    type: "income",
    category: "Salary",
    date: "2026-12-03",
    icon: "briefcase",
    color: "#16A36A",
  },
  {
    id: 3,
    title: "Spotify",
    subtitle: "Subscription",
    amount: 10.99,
    type: "expense",
    category: "Subscriptions",
    date: "2026-12-03",
    icon: "music.note",
    color: "#1DB954",
  },
  {
    id: 4,
    title: "Steam",
    subtitle: "Gaming",
    amount: 24.99,
    type: "expense",
    category: "Gaming",
    date: "2026-12-02",
    icon: "gamecontroller",
    color: "#64748B",
  },
  {
    id: 5,
    title: "Freelance",
    subtitle: "Projects",
    amount: 350,
    type: "income",
    category: "Freelance",
    date: "2026-12-01",
    icon: "laptopcomputer",
    color: "#16A36A",
  },
  {
    id: 6,
    title: "Lidl",
    subtitle: "Groceries",
    amount: 42.8,
    type: "expense",
    category: "Food",
    date: "2026-12-01",
    icon: "cart",
    color: "#2563EB",
  },
  {
    id: 7,
    title: "Uber",
    subtitle: "Transport",
    amount: 8.5,
    type: "expense",
    category: "Transport",
    date: "2026-11-28",
    icon: "car",
    color: "#64748B",
  },
  {
    id: 8,
    title: "Netflix",
    subtitle: "Subscription",
    amount: 13.99,
    type: "expense",
    category: "Subscriptions",
    date: "2026-11-25",
    icon: "play.rectangle",
    color: "#E50914",
  },
  {
    id: 9,
    title: "Salary",
    subtitle: "Work",
    amount: 1250,
    type: "income",
    category: "Salary",
    date: "2026-11-20",
    icon: "briefcase",
    color: "#16A36A",
  },
];

const months = [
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

const categories = [
  "All",
  "Food",
  "Shopping",
  "Gaming",
  "Transport",
  "Subscriptions",
  "Salary",
  "Freelance",
];

const normalizeSearch = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-FI", {
    style: "currency",
    currency: "EUR",
  }).format(value);

const formatDate = (date: string) => {
  const parsed = new Date(`${date}T12:00:00`);

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (parsed.toDateString() === today.toDateString()) return "Today";
  if (parsed.toDateString() === yesterday.toDateString()) return "Yesterday";

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function SpendingsScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const [transactions] = useState(initialTransactions);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<
    "all" | "expense" | "income"
  >("all");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [monthDropdownVisible, setMonthDropdownVisible] = useState(false);

  const colors = {
    background: isDark ? "#111214" : "#F5F6F8",
    surface: isDark ? "#1C1D21" : "#FFFFFF",
    secondarySurface: isDark ? "#27292E" : "#F0F1F4",
    border: isDark ? "#303238" : "#E8E9ED",
    text: isDark ? "#F5F5F7" : "#17181B",
    secondaryText: isDark ? "#92949D" : "#858791",
    accent: "#1578E8",
    green: "#16A36A",
    red: "#E05252",
  };

  const monthTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const date = new Date(`${item.date}T12:00:00`);

      return (
        date.getMonth() === selectedMonth && date.getFullYear() === selectedYear
      );
    });
  }, [transactions, selectedMonth, selectedYear]);

  const totalIncome = monthTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = monthTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpenses;

  const filteredTransactions = useMemo(() => {
    const normalizedQuery = normalizeSearch(search);

    return monthTransactions
      .filter((item) => {
        const matchesSearch =
          normalizedQuery.length === 0 ||
          normalizeSearch(item.title).includes(normalizedQuery);

        const matchesType =
          selectedType === "all" || item.type === selectedType;

        const matchesCategory =
          selectedCategory === "All" || item.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [monthTransactions, search, selectedType, selectedCategory]);

  const groupedTransactions = useMemo(() => {
    return filteredTransactions.reduce<Record<string, Transaction[]>>(
      (groups, item) => {
        if (!groups[item.date]) {
          groups[item.date] = [];
        }

        groups[item.date].push(item);

        return groups;
      },
      {},
    );
  }, [filteredTransactions]);

  const changeYear = (direction: number) => {
    setSelectedYear((year) => year + direction);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces
        >
          <View style={styles.pageContent}>
            <View style={styles.header}>
              <View>
                <ThemedText style={styles.headerTitle}>Transactions</ThemedText>
                <ThemedText
                  style={[
                    styles.headerSubtitle,
                    { color: colors.secondaryText },
                  ]}
                >
                  Manage your money
                </ThemedText>
              </View>

              <Pressable
                style={styles.addButton}
                onPress={() => router.push("/new")}
              >
                <SymbolView
                  name="plus"
                  size={21}
                  tintColor="#FFFFFF"
                  weight="semibold"
                />
              </Pressable>
            </View>

            <View style={[styles.balanceCard, { backgroundColor: "#1578E8" }]}>
              <View style={styles.balanceTop}>
                <View>
                  <ThemedText style={styles.balanceLabel}>CASH FLOW</ThemedText>
                  <ThemedText style={styles.balanceAmount}>
                    {formatMoney(balance)}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.balanceDivider} />

              <View style={styles.balanceBottom}>
                <View style={styles.balanceMetric}>
                  <View style={styles.metricLabel}>
                    <SymbolView
                      name="arrow.down.left"
                      size={13}
                      tintColor="#B9F5D4"
                    />
                    <ThemedText style={styles.metricTitle}>Income</ThemedText>
                  </View>
                  <ThemedText style={styles.metricAmount}>
                    {formatMoney(totalIncome)}
                  </ThemedText>
                </View>

                <View style={styles.balanceMetric}>
                  <View style={styles.metricLabel}>
                    <SymbolView
                      name="arrow.up.right"
                      size={13}
                      tintColor="#FFD0D0"
                    />
                    <ThemedText style={styles.metricTitle}>Expenses</ThemedText>
                  </View>
                  <ThemedText style={styles.metricAmount}>
                    {formatMoney(totalExpenses)}
                  </ThemedText>
                </View>
              </View>
            </View>

            <View style={styles.monthSection}>
              <View>
                <ThemedText
                  style={[
                    styles.sectionEyebrow,
                    { color: colors.secondaryText },
                  ]}
                >
                  PERIOD
                </ThemedText>

                <Pressable
                  style={[
                    styles.monthSelector,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setMonthDropdownVisible(true)}
                >
                  <ThemedText style={styles.monthSelectorText}>
                    {months[selectedMonth]} {selectedYear}
                  </ThemedText>

                  <SymbolView
                    name="chevron.down"
                    size={13}
                    tintColor={colors.secondaryText}
                  />
                </Pressable>
              </View>

              <View style={styles.yearControls}>
                <Pressable
                  style={[
                    styles.yearButton,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => changeYear(-1)}
                >
                  <SymbolView
                    name="chevron.left"
                    size={14}
                    tintColor={colors.text}
                  />
                </Pressable>

                <Pressable
                  style={[
                    styles.yearButton,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => changeYear(1)}
                >
                  <SymbolView
                    name="chevron.right"
                    size={14}
                    tintColor={colors.text}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.summaryRow}>
              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.summaryIcon}>
                  <SymbolView
                    name="arrow.down.left"
                    size={17}
                    tintColor={colors.green}
                  />
                </View>

                <ThemedText
                  style={[styles.summaryLabel, { color: colors.secondaryText }]}
                >
                  Total income
                </ThemedText>

                <ThemedText
                  style={[styles.summaryAmount, { color: colors.green }]}
                >
                  {formatMoney(totalIncome)}
                </ThemedText>
              </View>

              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.summaryIcon}>
                  <SymbolView
                    name="arrow.up.right"
                    size={17}
                    tintColor={colors.red}
                  />
                </View>

                <ThemedText
                  style={[styles.summaryLabel, { color: colors.secondaryText }]}
                >
                  Total expenses
                </ThemedText>

                <ThemedText
                  style={[styles.summaryAmount, { color: colors.red }]}
                >
                  {formatMoney(totalExpenses)}
                </ThemedText>
              </View>
            </View>

            <View style={styles.historyHeader}>
              <View>
                <ThemedText style={styles.sectionTitle}>History</ThemedText>
                <ThemedText
                  style={[
                    styles.historySubtitle,
                    { color: colors.secondaryText },
                  ]}
                >
                  {filteredTransactions.length} transactions
                </ThemedText>
              </View>
            </View>

            <View
              style={[
                styles.searchContainer,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <SymbolView
                name="magnifyingglass"
                size={17}
                tintColor={colors.secondaryText}
              />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search transactions..."
                placeholderTextColor={colors.secondaryText}
                style={[styles.searchInput, { color: colors.text }]}
                returnKeyType="search"
                autoCorrect={false}
              />

              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")}>
                  <SymbolView
                    name="xmark.circle.fill"
                    size={17}
                    tintColor={colors.secondaryText}
                  />
                </Pressable>
              )}
            </View>

            <View style={styles.typeFilters}>
              {[
                { label: "All", value: "all" },
                { label: "Expenses", value: "expense" },
                { label: "Income", value: "income" },
              ].map((filter) => {
                const active = selectedType === filter.value;

                return (
                  <Pressable
                    key={filter.value}
                    onPress={() =>
                      setSelectedType(
                        filter.value as "all" | "expense" | "income",
                      )
                    }
                    style={[
                      styles.typeFilter,
                      {
                        backgroundColor: active
                          ? colors.accent
                          : colors.surface,
                        borderColor: active ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.typeFilterText,
                        { color: active ? "#FFFFFF" : colors.secondaryText },
                      ]}
                    >
                      {filter.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
              contentContainerStyle={styles.categoryContent}
            >
              {categories.map((category) => {
                const active = selectedCategory === category;

                return (
                  <Pressable
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                    style={[
                      styles.categoryFilter,
                      {
                        backgroundColor: active
                          ? isDark
                            ? "#173B62"
                            : "#E5F1FF"
                          : colors.surface,
                        borderColor: active ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.categoryText,
                        {
                          color: active ? colors.accent : colors.secondaryText,
                        },
                      ]}
                    >
                      {category}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.transactionsList}>
              {Object.entries(groupedTransactions).length > 0 ? (
                Object.entries(groupedTransactions).map(([date, items]) => (
                  <View key={date} style={styles.dateGroup}>
                    <View style={styles.dateHeader}>
                      <ThemedText
                        style={[
                          styles.dateTitle,
                          { color: colors.secondaryText },
                        ]}
                      >
                        {formatDate(date)}
                      </ThemedText>

                      <ThemedText
                        style={[
                          styles.dateCount,
                          { color: colors.secondaryText },
                        ]}
                      >
                        {items.length}{" "}
                        {items.length === 1 ? "transaction" : "transactions"}
                      </ThemedText>
                    </View>

                    <View
                      style={[
                        styles.transactionGroup,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      {items.map((item, index) => (
                        <View key={item.id}>
                          <View style={styles.transactionRow}>
                            <View
                              style={[
                                styles.transactionIcon,
                                { backgroundColor: `${item.color}18` },
                              ]}
                            >
                              <SymbolView
                                name={item.icon}
                                size={19}
                                tintColor={item.color}
                              />
                            </View>

                            <View style={styles.transactionInfo}>
                              <ThemedText
                                style={styles.transactionTitle}
                                numberOfLines={1}
                              >
                                {item.title}
                              </ThemedText>

                              <ThemedText
                                style={[
                                  styles.transactionSubtitle,
                                  { color: colors.secondaryText },
                                ]}
                              >
                                {item.subtitle}
                              </ThemedText>
                            </View>

                            <View style={styles.transactionAmountContainer}>
                              <ThemedText
                                style={[
                                  styles.transactionAmount,
                                  {
                                    color:
                                      item.type === "income"
                                        ? colors.green
                                        : colors.text,
                                  },
                                ]}
                              >
                                {item.type === "income" ? "+" : "−"}
                                {formatMoney(item.amount)}
                              </ThemedText>

                              <ThemedText
                                style={[
                                  styles.transactionType,
                                  { color: colors.secondaryText },
                                ]}
                              >
                                {item.type === "income" ? "Income" : "Expense"}
                              </ThemedText>
                            </View>
                          </View>

                          {index !== items.length - 1 && (
                            <View
                              style={[
                                styles.transactionDivider,
                                { backgroundColor: colors.border },
                              ]}
                            />
                          )}
                        </View>
                      ))}
                    </View>
                  </View>
                ))
              ) : (
                <View
                  style={[
                    styles.emptyState,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.emptyIcon,
                      { backgroundColor: colors.secondarySurface },
                    ]}
                  >
                    <SymbolView
                      name="tray"
                      size={25}
                      tintColor={colors.secondaryText}
                    />
                  </View>

                  <ThemedText style={styles.emptyTitle}>
                    No transactions found
                  </ThemedText>

                  <ThemedText
                    style={[
                      styles.emptySubtitle,
                      { color: colors.secondaryText },
                    ]}
                  >
                    Try changing your filters or search query.
                  </ThemedText>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={monthDropdownVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMonthDropdownVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMonthDropdownVisible(false)}
        >
          <Pressable
            style={[
              styles.monthModal,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>Select month</ThemedText>

              <Pressable onPress={() => setMonthDropdownVisible(false)}>
                <SymbolView
                  name="xmark"
                  size={17}
                  tintColor={colors.secondaryText}
                />
              </Pressable>
            </View>

            <View style={styles.modalYearRow}>
              <Pressable
                style={[
                  styles.modalYearButton,
                  { backgroundColor: colors.secondarySurface },
                ]}
                onPress={() => changeYear(-1)}
              >
                <SymbolView
                  name="chevron.left"
                  size={14}
                  tintColor={colors.text}
                />
              </Pressable>

              <ThemedText style={styles.modalYear}>{selectedYear}</ThemedText>

              <Pressable
                style={[
                  styles.modalYearButton,
                  { backgroundColor: colors.secondarySurface },
                ]}
                onPress={() => changeYear(1)}
              >
                <SymbolView
                  name="chevron.right"
                  size={14}
                  tintColor={colors.text}
                />
              </Pressable>
            </View>

            <View style={styles.monthGrid}>
              {months.map((month, index) => {
                const active = selectedMonth === index;

                return (
                  <Pressable
                    key={month}
                    onPress={() => {
                      setSelectedMonth(index);
                      setMonthDropdownVisible(false);
                    }}
                    style={[
                      styles.monthOption,
                      {
                        backgroundColor: active
                          ? colors.accent
                          : colors.secondarySurface,
                      },
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.monthOptionText,
                        { color: active ? "#FFFFFF" : colors.text },
                      ]}
                    >
                      {month.slice(0, 3)}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              style={styles.currentMonthButton}
              onPress={() => {
                const now = new Date();
                setSelectedMonth(now.getMonth());
                setSelectedYear(now.getFullYear());
                setMonthDropdownVisible(false);
              }}
            >
              <ThemedText style={styles.currentMonthText}>
                Go to current month
              </ThemedText>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
  },

  safeArea: {
    flex: 1,
    width: "100%",
    alignSelf: "center",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingBottom: 0,
  },

  scrollView: {
    flex: 1,
    width: "100%",
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + 40,
  },

  pageContent: {
    width: "100%",
    gap: 22,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 27,
    fontWeight: "700",
    letterSpacing: -0.8,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  addButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#1578E8",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceCard: {
    borderRadius: 23,
    padding: 21,
    gap: 19,
  },
  balanceTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  balanceLabel: {
    color: "#D6E9FF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "700",
    letterSpacing: -1,
    marginTop: 7,
  },
  balanceIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF25",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceDivider: {
    height: 1,
    backgroundColor: "#FFFFFF35",
  },
  balanceBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  balanceMetric: {
    gap: 7,
  },
  metricLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metricTitle: {
    color: "#D6E9FF",
    fontSize: 12,
  },
  metricAmount: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  monthSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  monthSelectorText: {
    fontSize: 14,
    fontWeight: "600",
  },
  yearControls: {
    flexDirection: "row",
    gap: 7,
  },
  yearButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 11,
  },
  summaryCard: {
    flex: 1,
    padding: 14,
    borderRadius: 17,
    borderWidth: 1,
    gap: 8,
  },
  summaryIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: "#88888812",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryLabel: {
    fontSize: 11,
  },
  summaryAmount: {
    fontSize: 16,
    fontWeight: "700",
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: -9,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  historySubtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  searchContainer: {
    height: 47,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    paddingVertical: 0,
  },
  typeFilters: {
    flexDirection: "row",
    gap: 8,
  },
  typeFilter: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
  typeFilterText: {
    fontSize: 12,
    fontWeight: "600",
  },
  categoryScroll: {
    flexGrow: 0,
    marginTop: -7,
  },
  categoryContent: {
    gap: 8,
    paddingRight: 4,
  },
  categoryFilter: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
  },
  transactionsList: {
    gap: 19,
  },
  dateGroup: {
    gap: 9,
  },
  dateHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateTitle: {
    fontSize: 12,
    fontWeight: "600",
  },
  dateCount: {
    fontSize: 11,
  },
  transactionGroup: {
    borderRadius: 17,
    borderWidth: 1,
    paddingHorizontal: 13,
  },
  transactionRow: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionInfo: {
    flex: 1,
    gap: 4,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  transactionSubtitle: {
    fontSize: 11,
  },
  transactionAmountContainer: {
    alignItems: "flex-end",
    gap: 4,
  },
  transactionAmount: {
    fontSize: 13,
    fontWeight: "700",
  },
  transactionType: {
    fontSize: 10,
  },
  transactionDivider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 54,
  },
  emptyState: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  emptyIcon: {
    width: 53,
    height: 53,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 3,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000075",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  monthModal: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 23,
    borderWidth: 1,
    padding: 19,
    gap: 19,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  modalYearRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 22,
  },
  modalYearButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  modalYear: {
    fontSize: 17,
    fontWeight: "700",
    minWidth: 55,
    textAlign: "center",
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  monthOption: {
    width: "30%",
    flexGrow: 1,
    height: 43,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  monthOptionText: {
    fontSize: 13,
    fontWeight: "600",
  },
  currentMonthButton: {
    alignItems: "center",
    paddingVertical: 11,
  },
  currentMonthText: {
    color: "#1578E8",
    fontSize: 13,
    fontWeight: "600",
  },
});

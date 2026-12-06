import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AnimatedPressable } from "@/components/animated-pressable";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import {
  getAccountBalance,
  getAvailableToSpend,
  getMonthlyRequiredExpenses,
  getReservedAmount,
  useAppData,
  type Transaction,
} from "@/data/app-data";
import { getCategoryStyle } from "@/data/transaction-categories";
import { useTheme } from "@/hooks/use-theme";

const formatMoney = (value: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);

function sumTransactions(items: Transaction[], type: Transaction["type"]) {
  return items
    .filter((item) => item.type === type)
    .reduce((sum, item) => sum + item.amount, 0);
}

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { data } = useAppData();
  const accountBalance = data ? getAccountBalance(data) : 0;
  const availableToSpend = data ? getAvailableToSpend(data) : 0;
  const reservedAmount = data ? getReservedAmount(data) : 0;
  const now = new Date();
  const [monthDate, setMonthDate] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );
  const [activeType, setActiveType] = useState<"expense" | "income">("expense");

  const monthTransactions = useMemo(
    () =>
      (data?.transactions ?? []).filter((item) => {
        const date = new Date(`${item.date}T12:00:00`);
        return (
          date.getFullYear() === monthDate.getFullYear() &&
          date.getMonth() === monthDate.getMonth()
        );
      }),
    [data?.transactions, monthDate],
  );

  const income = sumTransactions(monthTransactions, "income");
  const expenses = sumTransactions(monthTransactions, "expense");
  const balance = income - expenses;
  const groupedAmounts = monthTransactions
    .filter((item) => item.type === activeType)
    .reduce<Record<string, number>>((totals, item) => {
      totals[item.category] = (totals[item.category] ?? 0) + item.amount;
      return totals;
    }, {});
  const categories = Object.entries(groupedAmounts).sort(
    ([, first], [, second]) => second - first,
  );
  const categoryTotal = categories.reduce((sum, [, amount]) => sum + amount, 0);
  const recentTransactions = [...monthTransactions]
    .sort((first, second) => second.date.localeCompare(first.date))
    .slice(0, 6);
  const monthLabel = monthDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const changeMonth = (amount: number) => {
    setMonthDate(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View>
              <ThemedText style={styles.title}>
                Hi, {data?.name || "there"}!
              </ThemedText>
              <ThemedText style={styles.subtitle}>
                Your finances this month
              </ThemedText>
            </View>
            <AnimatedPressable
              style={[
                styles.headerButton,
                { backgroundColor: theme.accentSubtle },
              ]}
              onPress={() => router.push("/analytics")}
              accessibilityLabel="Open analytics"
            >
              <SymbolView
                name="chart.bar.xaxis"
                size={19}
                tintColor={theme.accent}
              />
            </AnimatedPressable>
          </View>

          <View style={styles.balanceCard}>
            <View style={styles.balanceHeader}>
              <ThemedText style={styles.balanceLabel}>
                MONTHLY BALANCE
              </ThemedText>
              <View style={styles.monthSelector}>
                <AnimatedPressable
                  style={styles.monthArrow}
                  onPress={() => changeMonth(-1)}
                  accessibilityLabel="Previous month"
                >
                  <SymbolView
                    name="chevron.left"
                    size={13}
                    tintColor="#1578E8"
                  />
                </AnimatedPressable>
                <Text style={styles.monthText}>{monthLabel}</Text>
                <AnimatedPressable
                  style={styles.monthArrow}
                  onPress={() => changeMonth(1)}
                  accessibilityLabel="Next month"
                >
                  <SymbolView
                    name="chevron.right"
                    size={13}
                    tintColor="#1578E8"
                  />
                </AnimatedPressable>
              </View>
            </View>

            <ThemedText style={styles.balanceCaption}>
              Income minus expenses
            </ThemedText>
            <Text style={styles.balanceAmount}>
              {formatMoney(balance, data?.currency ?? "EUR")}
            </Text>

            <View style={styles.balanceDivider} />
            <View style={styles.summaryRow}>
              <View>
                <Text style={styles.summaryLabel}>Income</Text>
                <Text style={styles.summaryIncome}>
                  {formatMoney(income, data?.currency ?? "EUR")}
                </Text>
              </View>
              <View style={styles.summaryRight}>
                <Text style={styles.summaryLabel}>Expenses</Text>
                <Text style={styles.summaryExpense}>
                  {formatMoney(expenses, data?.currency ?? "EUR")}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.availableCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View>
              <ThemedText style={styles.availableTitle}>
                {data?.postingMonthOverride
                  ? "Available in selected month"
                  : "Available this month"}
              </ThemedText>
              <ThemedText style={styles.availableAmount}>
                {formatMoney(availableToSpend, data?.currency ?? "EUR")}
              </ThemedText>
            </View>
            <View style={styles.reservedSummary}>
              <ThemedText
                style={[styles.reservedLabel, { color: theme.textSecondary }]}
              >
                Total balance
              </ThemedText>
              <ThemedText style={styles.reservedAmount}>
                {formatMoney(accountBalance, data?.currency ?? "EUR")}
              </ThemedText>
              <ThemedText
                style={[styles.reservedLabel, { color: theme.textSecondary }]}
              >
                Reserved
              </ThemedText>
              <ThemedText style={styles.reservedAmount}>
                {formatMoney(reservedAmount, data?.currency ?? "EUR")}
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.requiredExpensesCard,
              { backgroundColor: theme.surface },
            ]}
          >
            <View style={styles.requiredExpensesCopy}>
              <ThemedText style={styles.sectionTitle}>
                Mandatory monthly expenses
              </ThemedText>
              <ThemedText
                style={[styles.subtitle, { color: theme.textSecondary }]}
              >
                Set aside for bills and essentials
              </ThemedText>
              <ThemedText style={styles.requiredExpensesAmount}>
                {formatMoney(
                  data ? getMonthlyRequiredExpenses(data) : 0,
                  data?.currency ?? "EUR",
                )}
              </ThemedText>
            </View>
            <View
              style={[
                styles.headerButton,
                { backgroundColor: theme.accentSubtle },
              ]}
            >
              <SymbolView name="calendar" size={20} tintColor={theme.accent} />
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Categories</ThemedText>
            <AnimatedPressable onPress={() => router.push("/analytics")}>
              <ThemedText style={styles.link}>Analytics</ThemedText>
            </AnimatedPressable>
          </View>

          <View
            style={[
              styles.segmentedControl,
              { backgroundColor: theme.surfaceSecondary },
            ]}
          >
            {(["expense", "income"] as const).map((type) => (
              <AnimatedPressable
                key={type}
                style={[
                  styles.segment,
                  activeType === type && styles.segmentActive,
                ]}
                onPress={() => setActiveType(type)}
              >
                <ThemedText
                  style={[
                    styles.segmentText,
                    activeType === type && styles.segmentTextActive,
                  ]}
                >
                  {type === "expense" ? "Expenses" : "Income"}
                </ThemedText>
              </AnimatedPressable>
            ))}
          </View>

          {categories.length ? (
            <View style={styles.categoryList}>
              {categories.map(([name, amount]) => {
                const category = getCategoryStyle(name, activeType);
                const share =
                  categoryTotal > 0
                    ? Math.round((amount / categoryTotal) * 100)
                    : 0;

                return (
                  <View key={name} style={styles.categoryRow}>
                    <View
                      style={[
                        styles.categoryIcon,
                        { backgroundColor: `${category.color}18` },
                      ]}
                    >
                      <SymbolView
                        name={category.icon}
                        size={17}
                        tintColor={category.color}
                      />
                    </View>
                    <View style={styles.categoryInfo}>
                      <ThemedText style={styles.categoryName}>
                        {name}
                      </ThemedText>
                      <View
                        style={[
                          styles.progressBackground,
                          { backgroundColor: theme.progressTrack },
                        ]}
                      >
                        <View
                          style={[
                            styles.progressFill,
                            {
                              width: `${share}%`,
                              backgroundColor: category.color,
                            },
                          ]}
                        />
                      </View>
                    </View>
                    <ThemedText style={styles.categoryAmount}>
                      {formatMoney(amount, data?.currency ?? "EUR")}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          ) : (
            <View
              style={[styles.emptyCard, { backgroundColor: theme.surface }]}
            >
              <ThemedText style={styles.emptyText}>
                No {activeType === "expense" ? "expenses" : "income"} this month
                yet.
              </ThemedText>
            </View>
          )}

          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>
              Recent transactions
            </ThemedText>
            <AnimatedPressable onPress={() => router.push("/spendings")}>
              <ThemedText style={styles.link}>All transactions</ThemedText>
            </AnimatedPressable>
          </View>

          {recentTransactions.length ? (
            recentTransactions.map((transaction) => {
              const category = getCategoryStyle(
                transaction.category,
                transaction.type,
              );
              return (
                <AnimatedPressable
                  key={transaction.id}
                  style={styles.transactionRow}
                  onPress={() => router.push("/spendings")}
                >
                  <View
                    style={[
                      styles.categoryIcon,
                      { backgroundColor: `${category.color}18` },
                    ]}
                  >
                    <SymbolView
                      name={category.icon}
                      size={17}
                      tintColor={category.color}
                    />
                  </View>
                  <View style={styles.transactionInfo}>
                    <ThemedText style={styles.categoryName}>
                      {transaction.title}
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.transactionMeta,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {transaction.category} · {transaction.date}
                    </ThemedText>
                  </View>
                  <ThemedText
                    style={[
                      styles.transactionAmount,
                      transaction.type === "income" && {
                        color: theme.success,
                      },
                    ]}
                  >
                    {transaction.type === "income" ? "+" : "−"}
                    {formatMoney(transaction.amount, data?.currency ?? "EUR")}
                  </ThemedText>
                </AnimatedPressable>
              );
            })
          ) : (
            <View
              style={[styles.emptyCard, { backgroundColor: theme.surface }]}
            >
              <ThemedText style={styles.emptyText}>
                Your transactions will appear here.
              </ThemedText>
            </View>
          )}
        </ScrollView>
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
  content: {
    paddingTop: 10,
    paddingBottom: 30,
    gap: 18,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 3,
    color: "#9299A5",
    fontSize: 13,
  },
  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#1578E812",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceCard: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: "#1578E8",
  },
  availableCard: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 17,
    paddingVertical: 13,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  availableTitle: {
    fontSize: 13,
    fontWeight: "600",
  },
  availableAmount: {
    marginTop: 4,
    fontSize: 21,
    fontWeight: "800",
  },
  reservedSummary: {
    alignItems: "flex-end",
    gap: 4,
  },
  reservedLabel: {
    fontSize: 11,
  },
  reservedAmount: {
    fontSize: 13,
    fontWeight: "700",
  },
  balanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  balanceLabel: {
    color: "#FFFFFFB8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  monthArrow: {
    width: 27,
    height: 27,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  monthText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  balanceCaption: {
    marginTop: 25,
    color: "#FFFFFFB8",
    fontSize: 13,
  },
  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    marginTop: 5,
  },
  balanceDivider: {
    height: 1,
    backgroundColor: "#FFFFFF35",
    marginVertical: 17,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryRight: {
    alignItems: "flex-end",
  },
  summaryLabel: {
    color: "#FFFFFFA8",
    fontSize: 11,
  },
  summaryIncome: {
    marginTop: 4,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  summaryExpense: {
    marginTop: 4,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  requiredExpensesCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 20,
    backgroundColor: "#8888880D",
  },
  requiredExpensesCopy: {
    gap: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  requiredExpensesAmount: {
    marginTop: 3,
    fontSize: 20,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 3,
  },
  link: {
    color: "#1578E8",
    fontSize: 13,
    fontWeight: "600",
  },
  segmentedControl: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#88888812",
    borderRadius: 16,
    gap: 8,
    padding: 5,
  },
  segment: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 12,
  },
  segmentActive: {
    backgroundColor: "#1578E8",
  },
  segmentText: {
    color: "#9299A5",
    fontSize: 14,
    fontWeight: "500",
  },
  segmentTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  categoryList: {
    gap: 14,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryInfo: {
    flex: 1,
    gap: 8,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: "600",
  },
  categoryAmount: {
    fontSize: 13,
    fontWeight: "700",
  },
  progressBackground: {
    height: 5,
    borderRadius: 5,
    backgroundColor: "#88888818",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  emptyCard: {
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#8888880D",
  },
  emptyText: {
    fontSize: 13,
    color: "#9299A5",
  },
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 5,
  },
  transactionInfo: {
    flex: 1,
    gap: 4,
  },
  transactionMeta: {
    color: "#9299A5",
    fontSize: 11,
  },
  transactionAmount: {
    fontSize: 13,
    fontWeight: "700",
  },
  incomeAmount: {
    color: "#20A66A",
  },
  addButton: {
    height: 52,
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: "#1578E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

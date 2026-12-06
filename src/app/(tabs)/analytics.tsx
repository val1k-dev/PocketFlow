import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AnimatedPressable } from "@/components/animated-pressable";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import {
  getAvailableToSpend,
  getMonthlyRequiredExpenses,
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

export default function AnalyticsScreen() {
  const theme = useTheme();
  const { data } = useAppData();
  const now = new Date();
  const [monthDate, setMonthDate] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1),
  );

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
  const previousDate = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth() - 1,
    1,
  );
  const previousTransactions = (data?.transactions ?? []).filter((item) => {
    const date = new Date(`${item.date}T12:00:00`);
    return (
      date.getFullYear() === previousDate.getFullYear() &&
      date.getMonth() === previousDate.getMonth()
    );
  });
  const totalIncome = sumTransactions(monthTransactions, "income");
  const totalSpent = sumTransactions(monthTransactions, "expense");
  const previousSpent = sumTransactions(previousTransactions, "expense");
  const requiredExpenses = data ? getMonthlyRequiredExpenses(data) : 0;
  const availableToSpend = data ? getAvailableToSpend(data) : 0;
  const monthLabel = monthDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const categories = monthTransactions
    .filter((item) => item.type === "expense")
    .reduce<Record<string, number>>((totals, item) => {
      totals[item.category] = (totals[item.category] ?? 0) + item.amount;
      return totals;
    }, {});
  const categoryEntries = Object.entries(categories).sort(
    ([, first], [, second]) => second - first,
  );

  const changeMonth = (amount: number) => {
    setMonthDate(
      (current) => new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );
  };

  let comparison = "No data for the previous month";
  if (previousSpent > 0) {
    const difference = Math.round(
      (Math.abs(previousSpent - totalSpent) / previousSpent) * 100,
    );
    comparison =
      totalSpent <= previousSpent
        ? `${difference}% less than last month`
        : `${difference}% more than last month`;
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <ThemedText style={styles.title}>Analytics</ThemedText>
            <ThemedText
              style={[styles.subtitle, { color: theme.textSecondary }]}
            >
              Your spending overview
            </ThemedText>
          </View>

          <View style={styles.monthSelector}>
            <AnimatedPressable
              onPress={() => changeMonth(-1)}
              style={[
                styles.monthButton,
                { backgroundColor: theme.surfaceSecondary },
              ]}
              accessibilityLabel="Previous month"
            >
              <SymbolView
                name="chevron.left"
                size={15}
                tintColor={theme.accent}
              />
            </AnimatedPressable>
            <ThemedText style={styles.monthText}>{monthLabel}</ThemedText>
            <AnimatedPressable
              onPress={() => changeMonth(1)}
              style={[
                styles.monthButton,
                { backgroundColor: theme.surfaceSecondary },
              ]}
              accessibilityLabel="Next month"
            >
              <SymbolView
                name="chevron.right"
                size={15}
                tintColor={theme.accent}
              />
            </AnimatedPressable>
          </View>

          <View style={styles.totalSection}>
            <ThemedText style={styles.eyebrow}>TOTAL SPENT</ThemedText>
            <ThemedText style={styles.totalAmount}>
              {formatMoney(totalSpent, data?.currency ?? "EUR")}
            </ThemedText>
            <ThemedText
              style={[
                styles.comparison,
                totalSpent > previousSpent && previousSpent > 0
                  ? { color: theme.danger }
                  : { color: theme.success },
              ]}
            >
              {comparison}
            </ThemedText>
          </View>

          <View
            style={[styles.summaryCard, { backgroundColor: theme.surface }]}
          >
            <ThemedText style={styles.cardTitle}>
              Monthly commitments
            </ThemedText>
            <View style={styles.commitmentsInfo}>
              <View style={styles.commitmentRow}>
                <ThemedText style={styles.mutedText}>
                  Required expenses
                </ThemedText>
                <ThemedText style={styles.commitmentValue}>
                  {formatMoney(requiredExpenses, data?.currency ?? "EUR")}
                </ThemedText>
              </View>
              <View style={styles.commitmentRow}>
                <ThemedText style={styles.mutedText}>Spent this month</ThemedText>
                <ThemedText style={styles.commitmentValue}>
                  {formatMoney(totalSpent, data?.currency ?? "EUR")}
                </ThemedText>
              </View>
              <View style={styles.commitmentRow}>
                <ThemedText style={styles.mutedText}>
                  Available to spend
                </ThemedText>
                <ThemedText
                  style={[styles.commitmentValue, { color: theme.accent }]}
                >
                  {formatMoney(availableToSpend, data?.currency ?? "EUR")}
                </ThemedText>
              </View>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View
              style={[styles.metricCard, { backgroundColor: theme.surface }]}
            >
              <View
                style={[
                  styles.metricIcon,
                  { backgroundColor: theme.successSubtle },
                ]}
              >
                <SymbolView
                  name="arrow.down.left"
                  size={17}
                  tintColor={theme.success}
                />
              </View>
              <ThemedText style={styles.mutedText}>Income</ThemedText>
              <ThemedText
                style={[styles.incomeAmount, { color: theme.success }]}
              >
                {formatMoney(totalIncome, data?.currency ?? "EUR")}
              </ThemedText>
            </View>
            <View
              style={[styles.metricCard, { backgroundColor: theme.surface }]}
            >
              <View
                style={[
                  styles.metricIcon,
                  { backgroundColor: theme.dangerSubtle },
                ]}
              >
                <SymbolView
                  name="arrow.up.right"
                  size={17}
                  tintColor={theme.danger}
                />
              </View>
              <ThemedText style={styles.mutedText}>Expenses</ThemedText>
              <ThemedText
                style={[styles.expenseAmount, { color: theme.danger }]}
              >
                {formatMoney(totalSpent, data?.currency ?? "EUR")}
              </ThemedText>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <ThemedText style={styles.cardTitle}>
              Spending categories
            </ThemedText>
            <ThemedText style={styles.mutedText}>
              {categoryEntries.length}
            </ThemedText>
          </View>

          {categoryEntries.length ? (
            <View style={styles.categoriesCard}>
              {categoryEntries.map(([name, amount]) => {
                const category = getCategoryStyle(name, "expense");
                const percentage =
                  totalSpent > 0
                    ? Math.round((amount / totalSpent) * 100)
                    : 0;

                return (
                  <View key={name} style={styles.categoryItem}>
                    <View style={styles.categoryTop}>
                      <View style={styles.categoryName}>
                        <View
                          style={[
                            styles.categoryIcon,
                            { backgroundColor: `${category.color}18` },
                          ]}
                        >
                          <SymbolView
                            name={category.icon}
                            size={15}
                            tintColor={category.color}
                          />
                        </View>
                        <ThemedText style={styles.categoryLabel}>
                          {name}
                        </ThemedText>
                      </View>
                      <View style={styles.categoryAmount}>
                        <ThemedText style={styles.amountText}>
                          {formatMoney(amount, data?.currency ?? "EUR")}
                        </ThemedText>
                        <ThemedText style={styles.percentage}>
                          {percentage}%
                        </ThemedText>
                      </View>
                    </View>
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
                            width: `${percentage}%`,
                            backgroundColor: category.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <View
              style={[styles.emptyCard, { backgroundColor: theme.surface }]}
            >
              <ThemedText style={styles.mutedText}>
                No expenses recorded for this month yet.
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
    gap: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
  },
  subtitle: {
    color: "#9299A5",
    fontSize: 13,
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#88888812",
    alignItems: "center",
    justifyContent: "center",
  },
  monthText: {
    fontSize: 16,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  totalSection: {
    gap: 6,
  },
  eyebrow: {
    color: "#9299A5",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  totalAmount: {
    fontSize: 34,
    fontWeight: "800",
  },
  comparison: {
    fontSize: 13,
    fontWeight: "600",
  },
  summaryCard: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: "#8888880D",
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  commitmentsInfo: {
    marginTop: 16,
    gap: 13,
  },
  commitmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  mutedText: {
    color: "#9299A5",
    fontSize: 12,
  },
  commitmentValue: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "right",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
  },
  metricCard: {
    flex: 1,
    gap: 8,
    padding: 14,
    borderRadius: 17,
    backgroundColor: "#8888880D",
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  incomeAmount: {
    color: "#20A66A",
    fontSize: 14,
    fontWeight: "700",
  },
  expenseAmount: {
    color: "#E05252",
    fontSize: 14,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 3,
  },
  categoriesCard: {
    gap: 18,
  },
  categoryItem: {
    gap: 9,
  },
  categoryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  categoryName: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  categoryIcon: {
    width: 31,
    height: 31,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  categoryAmount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  amountText: {
    fontSize: 12,
    fontWeight: "700",
  },
  percentage: {
    width: 34,
    color: "#9299A5",
    fontSize: 11,
    textAlign: "right",
  },
  progressBackground: {
    height: 6,
    borderRadius: 6,
    backgroundColor: "#88888818",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
  },
  emptyCard: {
    padding: 17,
    borderRadius: 16,
    backgroundColor: "#8888880D",
  },
});

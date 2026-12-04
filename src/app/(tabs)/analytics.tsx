import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CircularProgress from "@/components/circularProgress";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

import {
  ScrollView as AppleScrollView,
  Host,
  RNHostView,
  VStack,
} from "@expo/ui/swift-ui";

import { scrollClipDisabled } from "@expo/ui/swift-ui/modifiers";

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
  {
    id: 1,
    name: "Food & Groceries",
    icon: "cart.fill",
    amount: 420,
    color: "#3985F7",
  },
  { id: 2, name: "Shopping", icon: "bag.fill", amount: 310, color: "#A17AF5" },
  { id: 3, name: "Transport", icon: "car.fill", amount: 180, color: "#F5A623" },
  {
    id: 4,
    name: "Entertainment",
    icon: "gamecontroller.fill",
    amount: 125,
    color: "#E76F91",
  },
  { id: 5, name: "Other", icon: "ellipsis", amount: 213.5, color: "#8C98A8" },
];

const transactions = [
  {
    id: 1,
    title: "Groceries",
    subtitle: "Today · Prisma",
    amount: 42.5,
    icon: "cart.fill",
  },
  {
    id: 2,
    title: "Transport",
    subtitle: "Yesterday · HSL",
    amount: 15,
    icon: "tram.fill",
  },
  {
    id: 3,
    title: "Shopping",
    subtitle: "Dec 2 · Online",
    amount: 89.9,
    icon: "bag.fill",
  },
];

const totalSpent = 1248.5;
const previousSpent = 1425;
const budget = 1800;
const remaining = budget - totalSpent;

export default function AnalyticsScreen() {
  const [monthId, setMonthId] = useState(11);

  const changeMonth = (direction: number) => {
    setMonthId((prev) => (prev + direction + 12) % 12);
  };

  const difference = Math.round(
    ((previousSpent - totalSpent) / previousSpent) * 100,
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>Analytics</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Your spending overview
          </ThemedText>
        </View>

        <View style={styles.monthSelector}>
          <Pressable onPress={() => changeMonth(-1)} style={styles.monthButton}>
            <ThemedText style={styles.monthArrow}>‹</ThemedText>
          </Pressable>

          <ThemedText style={styles.monthText}>{months[monthId]}</ThemedText>

          <Pressable onPress={() => changeMonth(1)} style={styles.monthButton}>
            <ThemedText style={styles.monthArrow}>›</ThemedText>
          </Pressable>
        </View>

        <View style={styles.totalSection}>
          <ThemedText style={styles.sectionLabel}>TOTAL SPENT</ThemedText>

          <ThemedText style={styles.totalAmount}>
            {totalSpent.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}{" "}
            $
          </ThemedText>

          <View style={styles.comparison}>
            <ThemedText style={styles.comparisonPositive}>
              ↓ {difference}%
            </ThemedText>
            <ThemedText style={styles.mutedText}>
              {" "}
              less than last month
            </ThemedText>
          </View>
        </View>

        <View style={styles.card}>
          <ThemedText style={styles.cardTitle}>Budget overview</ThemedText>

          <View style={styles.budgetContent}>
            <View style={styles.progressWrapper}>
              <CircularProgress
                progress={Math.round((totalSpent / budget) * 100)}
                size={110}
                strokeWidth={9}
              />
            </View>

            <View style={styles.budgetInfo}>
              <View style={styles.budgetRow}>
                <ThemedText style={styles.mutedText}>Budget</ThemedText>
                <ThemedText style={styles.budgetValue}>
                  {budget.toLocaleString("en-US")} $
                </ThemedText>
              </View>

              <View style={styles.budgetRow}>
                <ThemedText style={styles.mutedText}>Spent</ThemedText>
                <ThemedText style={styles.budgetValue}>
                  {totalSpent.toLocaleString("en-US")} $
                </ThemedText>
              </View>

              <View style={styles.budgetRow}>
                <ThemedText style={styles.mutedText}>Remaining</ThemedText>
                <ThemedText style={styles.remainingValue}>
                  {remaining.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}{" "}
                  $
                </ThemedText>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.cardTitle}>
              Spending categories
            </ThemedText>
            <ThemedText style={styles.mutedText}>
              {categories.length} categories
            </ThemedText>
          </View>

          <Host style={{ width: "100%", height: 260 }}>
            <AppleScrollView
              axes="vertical"
              showsIndicators={false}
              modifiers={[scrollClipDisabled()]}
            >
              <VStack spacing={12}>
                {categories.map((category) => {
                  const percentage =
                    totalSpent > 0
                      ? Math.round((category.amount / totalSpent) * 100)
                      : 0;

                  return (
                    <RNHostView
                      key={category.id}
                      matchContents={{
                        vertical: true,
                        horizontal: false,
                      }}
                    >
                      <View style={styles.categoryItem}>
                        <View style={styles.categoryTop}>
                          <View style={styles.categoryNameContainer}>
                            <View
                              style={[
                                styles.categoryDot,
                                { backgroundColor: category.color },
                              ]}
                            />
                            <ThemedText style={styles.categoryName}>
                              {category.name}
                            </ThemedText>
                          </View>

                          <View style={styles.categoryAmountContainer}>
                            <ThemedText style={styles.categoryAmount}>
                              {category.amount.toFixed(2)} $
                            </ThemedText>
                            <ThemedText style={styles.categoryPercentage}>
                              {percentage}%
                            </ThemedText>
                          </View>
                        </View>

                        <View style={styles.progressBackground}>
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
                    </RNHostView>
                  );
                })}
              </VStack>
            </AppleScrollView>
          </Host>
        </View>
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
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: "700",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#9299A5",
    marginTop: 4,
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 26,
  },
  monthButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#88888812",
    alignItems: "center",
    justifyContent: "center",
  },
  monthArrow: {
    fontSize: 26,
    color: "#3985F7",
    marginTop: -3,
  },
  monthText: {
    fontSize: 16,
    fontWeight: "600",
  },
  totalSection: {
    marginBottom: 7,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#9299A5",
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: "700",
    marginTop: 7,
    letterSpacing: -1,
  },
  comparison: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
  },
  comparisonPositive: {
    color: "#25A66A",
    fontSize: 13,
    fontWeight: "600",
  },
  mutedText: {
    color: "#9299A5",
    fontSize: 12,
  },
  card: {
    borderRadius: 20,
    backgroundColor: "#8888880D",
    padding: 18,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  budgetContent: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    gap: 20,
  },
  progressWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  budgetInfo: {
    flex: 1,
    gap: 15,
  },
  budgetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  budgetValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  remainingValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#3985F7",
  },
  section: {},
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  categoryItem: {
    marginBottom: 19,
  },
  categoryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 9,
    gap: 8,
  },
  categoryNameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flex: 1,
  },
  categoryDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: "500",
  },
  categoryAmountContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  categoryAmount: {
    fontSize: 13,
    fontWeight: "600",
  },
  categoryPercentage: {
    fontSize: 12,
    color: "#9299A5",
    width: 35,
    textAlign: "right",
  },
  progressBackground: {
    height: 7,
    borderRadius: 10,
    backgroundColor: "#88888818",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  seeAll: {
    color: "#3985F7",
    fontSize: 13,
    fontWeight: "600",
  },
  transaction: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    gap: 12,
  },
  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#88888815",
    alignItems: "center",
    justifyContent: "center",
  },
  transactionIconText: {
    fontSize: 18,
  },
  transactionInfo: {
    flex: 1,
    gap: 3,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  transactionSubtitle: {
    fontSize: 12,
    color: "#9299A5",
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: "600",
  },
});

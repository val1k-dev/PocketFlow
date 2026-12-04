import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ScrollView as AppleScrollView,
  Host,
  HStack,
  RNHostView,
} from "@expo/ui/swift-ui";

import {
  padding as ApplePadding,
  scrollClipDisabled,
} from "@expo/ui/swift-ui/modifiers";

import CircularProgress from "@/components/circularProgress";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";

export default function HomeScreen() {
  const router = useRouter();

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

  const monthsTotal: Record<string, number> = {
    January: 1000,
    February: 10,
    March: 15,
    April: 123,
    May: 1000,
    June: 500,
    July: 123,
    August: 500,
    September: 600,
    October: 1000,
    November: 123,
    December: 123,
  };

  const [monthId, setMonthId] = useState(0);
  const [activeDirectory, setActiveDirectory] = useState("Expenses");

  const transactions = [
    {
      id: 1,
      type: 1,
      title: "Test",
      subtitle: "Received for test",
      amount: 215,
    },
    {
      id: 2,
      type: 2,
      title: "Test",
      subtitle: "Bought for test",
      amount: 2.15,
    },
    {
      id: 3,
      type: 1,
      title: "Test",
      subtitle: "Received for test",
      amount: 2.15,
    },
    {
      id: 4,
      type: 1,
      title: "Test",
      subtitle: "Received for test",
      amount: 215,
    },
    {
      id: 5,
      type: 1,
      title: "Test",
      subtitle: "Received for test",
      amount: 2.15,
    },
    {
      id: 6,
      type: 1,
      title: "Test",
      subtitle: "Received for test",
      amount: 2.15,
    },
    {
      id: 7,
      type: 1,
      title: "Test",
      subtitle: "Received for test",
      amount: 2.15,
    },
  ];

  const expenses = [
    {
      id: 1,
      title: "Food & Drinks",
      dayAmount: 20,
      left: 100,
      total: 2000,
    },
    {
      id: 2,
      title: "Gaming",
      dayAmount: 1,
      left: 1,
      total: 100,
    },
    {
      id: 3,
      title: "Shopping",
      dayAmount: 50,
      left: 500,
      total: 500,
    },
  ];

  const incomes = [
    {
      id: 1,
      title: "Salary",
      dayAmount: 12,
      left: 100,
      total: 2000,
    },
    {
      id: 2,
      title: "Business",
      dayAmount: 1000,
      left: 50000,
      total: 90000,
    },
    {
      id: 3,
      title: "Rent",
      dayAmount: 123,
      left: 500,
      total: 2000,
    },
  ];

  const handleSetMonth = (type: "minus" | "plus") => {
    setMonthId((prev) => {
      if (type === "minus") {
        return (prev - 1 + months.length) % months.length;
      }

      return (prev + 1) % months.length;
    });
  };

  const countLeftAmount = () => {
    let amount = monthsTotal[months[monthId]];

    transactions.forEach((item) => {
      if (item.type === 2) {
        amount -= item.amount;
      }
    });

    return amount;
  };

  const currentBalance = countLeftAmount();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.pageContent}
          showsVerticalScrollIndicator={false}
        >
          <ThemedView style={styles.heroSection}>
            <View style={styles.header}>
              <View>
                <ThemedText style={styles.headerTitle}>Home</ThemedText>

                <ThemedText style={styles.headerSubtitle}>
                  Your budget
                </ThemedText>
              </View>

              <Pressable
                style={styles.headerAction}
                onPress={() => router.push("/analytics")}
              >
                <SymbolView
                  name="chart.bar.xaxis"
                  size={19}
                  tintColor="#1578E8"
                />
              </Pressable>
            </View>

            <ThemedView style={styles.budgetCard}>
              <View style={styles.budgetHeader}>
                <ThemedText style={styles.budgetLabel}>
                  MONTHLY BALANCE
                </ThemedText>

                <View style={styles.monthSelector}>
                  <Pressable
                    style={styles.arrowContainer}
                    onPress={() => handleSetMonth("minus")}
                  >
                    <SymbolView
                      name="chevron.left"
                      size={14}
                      tintColor="#1578E8"
                    />
                  </Pressable>

                  <Text style={styles.monthText}>{months[monthId]}</Text>

                  <Pressable
                    style={styles.arrowContainer}
                    onPress={() => handleSetMonth("plus")}
                  >
                    <SymbolView
                      name="chevron.right"
                      size={14}
                      tintColor="#1578E8"
                    />
                  </Pressable>
                </View>
              </View>

              <ThemedText style={styles.budgetCaption}>
                Available balance
              </ThemedText>

              <Text style={styles.budgetTitle}>
                $
                {currentBalance.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>

              <View style={styles.budgetDivider} />

              <View style={styles.budgetFooter}>
                <View>
                  <Text style={styles.budgetFooterLabel}>Total balance</Text>

                  <Text style={styles.budgetFooterValue}>
                    ${monthsTotal[months[monthId]].toLocaleString("en-US")}
                  </Text>
                </View>

                <View style={styles.budgetFooterRight}>
                  <Text style={styles.budgetFooterLabel}>Month</Text>

                  <Text style={styles.budgetFooterValue}>
                    {months[monthId]}
                  </Text>
                </View>
              </View>
            </ThemedView>

            <View style={styles.directorySelector}>
              {(["Expenses", "Incomes"] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setActiveDirectory(item)}
                  style={[
                    styles.directoryButton,
                    activeDirectory === item && styles.directoryButtonActive,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.directoryText,
                      activeDirectory === item && styles.directoryTextActive,
                    ]}
                  >
                    {item}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            <Host
              style={{
                width: "100%",
                height: 170,
                marginBottom: 5,
              }}
            >
              <AppleScrollView
                axes="horizontal"
                showsIndicators={false}
                modifiers={[scrollClipDisabled()]}
              >
                <HStack
                  spacing={12}
                  modifiers={[
                    ApplePadding({
                      horizontal: 0,
                      vertical: 12,
                    }),
                  ]}
                >
                  {(activeDirectory === "Expenses" ? expenses : incomes).map(
                    (item) => (
                      <RNHostView key={item.id} matchContents>
                        <ThemedView style={styles.spendingCard}>
                          <Text style={styles.spendingTitle}>{item.title}</Text>

                          <Text style={styles.spendingDayAmount}>
                            {item.dayAmount}$/day
                          </Text>

                          <CircularProgress
                            progress={
                              item.total > 0
                                ? Math.round((item.left / item.total) * 100)
                                : 0
                            }
                            size={80}
                            strokeWidth={8}
                            marginLeft={10}
                          />

                          <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            style={styles.spendingLeftText}
                          >
                            {item.left}${" "}
                            <Text style={styles.spendingLeftTextSpan}>
                              left
                            </Text>
                            <Text style={styles.spendingLeftTextOut}>
                              {" "}
                              out of {item.total}$
                            </Text>
                          </Text>
                        </ThemedView>
                      </RNHostView>
                    ),
                  )}
                </HStack>
              </AppleScrollView>
            </Host>

            <View style={styles.transactionContainer}>
              <ThemedText style={styles.transactionHeading}>
                Transactions
              </ThemedText>

              <Pressable onPress={() => router.push("/spendings")}>
                <ThemedText style={styles.seeAll}>View all →</ThemedText>
              </Pressable>
            </View>

            <View style={styles.transactionsList}>
              {transactions.map((item, index) => (
                <ThemedView key={item.id} style={styles.transactionCard}>
                  <View
                    style={[
                      styles.transactionIcon,
                      {
                        backgroundColor:
                          item.type === 1 ? "#20A66A18" : "#1578E818",
                      },
                    ]}
                  >
                    <SymbolView
                      name={
                        item.type === 1 ? "arrow.down.left" : "arrow.up.right"
                      }
                      size={18}
                      tintColor={item.type === 1 ? "#20A66A" : "#1578E8"}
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
                      style={styles.transactionSubTitle}
                      numberOfLines={1}
                    >
                      {item.subtitle}
                    </ThemedText>
                  </View>

                  <View style={styles.transactionAmountContainer}>
                    <ThemedText
                      style={
                        item.type === 1
                          ? styles.transactionPositiveAmount
                          : styles.transactionNegativeAmount
                      }
                    >
                      {item.type === 1 ? "+" : "−"}
                      {item.amount.toFixed(2)}$
                    </ThemedText>

                    <ThemedText style={styles.transactionDate}>
                      {item.type === 1 ? "Income" : "Expense"}
                    </ThemedText>
                  </View>
                </ThemedView>
              ))}
            </View>
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },

  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    maxWidth: MaxContentWidth,
  },

  pageContent: {
    flexGrow: 1,
    paddingBottom: BottomTabInset + Spacing.four,
  },

  heroSection: {
    width: "100%",
    gap: Spacing.four,
  },

  /* HEADER */

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },

  headerTitle: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  headerSubtitle: {
    fontSize: 14,
    color: "#9299A5",
    marginTop: 3,
  },

  headerAction: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#1578E812",
    alignItems: "center",
    justifyContent: "center",
  },

  /* BUDGET CARD */

  budgetCard: {
    backgroundColor: "#1578E8",
    borderRadius: 24,
    padding: 20,

    shadowColor: "#1578E8",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 5,
  },

  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  budgetLabel: {
    color: "#FFFFFFB8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.1,
  },

  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  monthText: {
    color: "white",
    fontSize: 13,
    fontWeight: "600",
  },

  arrowContainer: {
    width: 27,
    height: 27,
    borderRadius: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },

  budgetCaption: {
    color: "#FFFFFFB8",
    fontSize: 13,
    marginTop: 27,
  },

  budgetTitle: {
    color: "white",
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1,
    marginTop: 5,
    textAlign: "left",
  },

  budgetDivider: {
    height: 1,
    backgroundColor: "#FFFFFF35",
    marginTop: 20,
    marginBottom: 15,
  },

  budgetFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  budgetFooterRight: {
    alignItems: "flex-end",
  },

  budgetFooterLabel: {
    color: "#FFFFFFA8",
    fontSize: 11,
  },

  budgetFooterValue: {
    color: "white",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 4,
  },

  /* DIRECTORY SELECTOR */

  directorySelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 5,
    borderRadius: 16,
    backgroundColor: "#88888812",
  },

  directoryButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 12,
  },

  directoryButtonActive: {
    backgroundColor: "#1578E8",
  },

  directoryText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#9299A5",
  },

  directoryTextActive: {
    fontSize: 14,
    fontWeight: "700",
    color: "white",
  },

  /* SPENDING CARDS */

  spendingCard: {
    backgroundColor: "white",
    borderRadius: 19,
    width: 190,
    flexShrink: 0,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.09,
    shadowRadius: 10,

    padding: 12,
  },

  spendingTitle: {
    fontWeight: "700",
    fontSize: 20,
    marginLeft: 10,
  },

  spendingDayAmount: {
    color: "gray",
    fontSize: 13,
    marginLeft: 10,
    marginTop: 2,
    marginBottom: 10,
  },

  spendingLeftText: {
    color: "#1578E8",
    marginTop: 10,
    fontSize: 20,
    fontWeight: "700",
  },

  spendingLeftTextSpan: {
    color: "#1578E8",
    fontSize: 15,
    fontWeight: "400",
  },

  spendingLeftTextOut: {
    color: "gray",
    fontSize: 12,
    fontWeight: "400",
  },

  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  transactionInfo: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },

  transactionTitle: {
    fontSize: 14,
    fontWeight: "600",
  },

  transactionSubTitle: {
    fontSize: 12,
    color: "#9299A5",
  },

  transactionAmountContainer: {
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 5,
  },

  transactionNegativeAmount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#E35D65",
  },

  transactionPositiveAmount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#20A66A",
  },

  transactionDate: {
    fontSize: 11,
    color: "#9299A5",
  },

  transactionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 5,
  },

  transactionHeading: {
    fontSize: 25,
    fontWeight: "700",
  },

  seeAll: {
    color: "#1578E8",
    fontSize: 13,
    fontWeight: "600",
  },

  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 13,
    borderRadius: 17,
    marginTop: 10,
  },

  transactionsList: {
    width: "100%",
  },
});

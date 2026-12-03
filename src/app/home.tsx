import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/theme";
import { SymbolView } from "expo-symbols";
import { useState } from "react";

import { Host, ScrollView } from "@expo/ui/swift-ui";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";

export default function HomeScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];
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
  const [monthId, setMonthId] = useState(0);
  const [activeDirectory, setActiveDirectory] = useState("Expenses");

  const transactions = [
    // type1 - income, type2 - outcome
    {
      id: 1,
      type: 1,
      title: "Test",
      subtitle: "Getted for test",
      amount: 2.15,
    },
    {
      id: 2,
      type: 2,
      title: "Test",
      subtitle: "Buyed for test",
      amount: 2.15,
    },
    {
      id: 3,
      title: "Test",
      type: 1,
      subtitle: "Getted for test",
      amount: 2.15,
    },
    {
      id: 4,
      title: "Test",
      type: 1,
      subtitle: "Getted for test",
      amount: 2.15,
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

  const handleOpenAllTransactions = () => {
    console.log("openedAllTransct");
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.heroSection}>
          <ThemedText type="smallBold" style={styles.title}>
            POCKETFLOW
          </ThemedText>
          <View style={styles.budgetCard}>
            <View style={styles.arrowCard}>
              <Pressable
                style={styles.arrowContainer}
                onPress={() => handleSetMonth("minus")}
              >
                <SymbolView name="chevron.left" size={18} tintColor="#1578E8" />
              </Pressable>
              <Text style={styles.monthText}>{months[monthId]}</Text>
              <Pressable
                style={styles.arrowContainer}
                onPress={() => handleSetMonth("plus")}
              >
                <SymbolView
                  name="chevron.right"
                  size={18}
                  tintColor="#1578E8"
                />
              </Pressable>
            </View>
            <Text style={styles.budgetTitle}>
              $1,000 <Text style={{ fontSize: 20 }}>left</Text>
            </Text>
            <Text
              style={{
                textAlign: "center",
                color: "white",
                fontSize: 10,
                padding: 10,
              }}
            >
              out of 10000$ balance
            </Text>
          </View>
          <View style={styles.directorySelector}>
            <Pressable onPress={() => setActiveDirectory("Expenses")}>
              {activeDirectory === "Expenses" ? (
                <Text style={styles.directoryTextActive}>Expenses</Text>
              ) : (
                <Text style={styles.directoryText}>Expenses</Text>
              )}
            </Pressable>
            <Pressable onPress={() => setActiveDirectory("Incomes")}>
              {activeDirectory === "Incomes" ? (
                <Text style={styles.directoryTextActive}>Incomes</Text>
              ) : (
                <Text style={styles.directoryText}>Incomes</Text>
              )}
            </Pressable>
          </View>
          <Host style={{ flex: 1, width: "100%" }}>
            <ScrollView axes="vertical" showsIndicators={false}>
              {transactions.map((item) => (
                <View style={styles.transactionCard}>
                  <View style={styles.transactionIcon}>
                    {item.type === 1 ? (
                      <SymbolView name="arrow.up" size={15} tintColor="white" />
                    ) : (
                      <SymbolView
                        name="arrow.down"
                        size={15}
                        tintColor="white"
                      />
                    )}
                  </View>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle}>{item.title}</Text>
                    <Text style={styles.transactionSubTitle}>
                      {item.subtitle}
                    </Text>
                  </View>

                  {item.type === 1 ? (
                    <Text style={styles.transactionPositiveAmount}>
                      +{item.amount}$
                    </Text>
                  ) : (
                    <Text style={styles.transactionNegativeAmount}>
                      -{item.amount}$
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </Host>
          <View style={styles.transactionContainer}>
            <Text style={{ fontSize: 25, fontWeight: 700 }}>Transactions</Text>
            <Pressable onPress={() => handleOpenAllTransactions()}>
              <Text style={{}}>View all</Text>
            </Pressable>
          </View>
          <Host style={{ flex: 1, width: "100%" }}>
            <ScrollView axes="vertical" showsIndicators={false}>
              {transactions.map((item) => (
                <View style={styles.transactionCard}>
                  <View style={styles.transactionIcon}>
                    {item.type === 1 ? (
                      <SymbolView name="arrow.up" size={15} tintColor="white" />
                    ) : (
                      <SymbolView
                        name="arrow.down"
                        size={15}
                        tintColor="white"
                      />
                    )}
                  </View>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle}>{item.title}</Text>
                    <Text style={styles.transactionSubTitle}>
                      {item.subtitle}
                    </Text>
                  </View>

                  {item.type === 1 ? (
                    <Text style={styles.transactionPositiveAmount}>
                      +{item.amount}$
                    </Text>
                  ) : (
                    <Text style={styles.transactionNegativeAmount}>
                      -{item.amount}$
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </Host>
        </View>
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
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  heroSection: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  title: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: 700,
  },
  budgetCard: {
    backgroundColor: "#1578E8",
    borderRadius: 20,
    padding: 10,
  },

  monthText: {
    color: "white",
    textAlign: "center",
    fontSize: 20,
  },

  arrowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    gap: 8,
    padding: 15,
  },

  arrowContainer: {
    padding: 5,
    borderRadius: 20,
    backgroundColor: "white",
    flexShrink: 0,
  },

  budgetTitle: {
    textAlign: "center",
    color: "white",
    fontSize: 40,
  },

  directorySelector: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 15,
  },

  directoryText: {
    fontSize: 20,
  },

  directoryTextActive: {
    fontWeight: 700,
    fontSize: 25,
  },

  transactionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    gap: 15,
    marginBottom: 5,
  },

  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 15,
    marginBottom: 5,
  },

  transactionIcon: {
    backgroundColor: "#1578E8",
    borderRadius: 20,
    padding: 10,
  },

  transactionInfo: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
  },

  transactionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },

  transactionSubTitle: {
    fontSize: 13,
    color: "gray",
  },

  transactionNegativeAmount: {
    fontSize: 16,
    fontWeight: "600",
    color: "red",
  },

  transactionPositiveAmount: {
    fontSize: 16,
    fontWeight: "600",
    color: "green",
  },
});

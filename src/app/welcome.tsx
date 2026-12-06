import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AnimatedPressable } from "@/components/animated-pressable";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <SymbolView name="chart.pie.fill" size={21} tintColor="#FFFFFF" />
          </View>
          <ThemedText style={styles.brandName}>PocketFlow</ThemedText>
        </View>

        <View style={styles.main}>
          <View style={styles.illustration}>
            <View style={styles.orbit} />
            <View style={styles.chartIcon}>
              <SymbolView
                name="chart.bar.xaxis"
                size={58}
                tintColor="#1578E8"
              />
            </View>
            <View style={[styles.floatIcon, styles.incomeIcon]}>
              <SymbolView
                name="arrow.down.left"
                size={19}
                tintColor="#20A66A"
              />
            </View>
            <View style={[styles.floatIcon, styles.expenseIcon]}>
              <SymbolView name="arrow.up.right" size={18} tintColor="#1578E8" />
            </View>
          </View>

          <ThemedText style={styles.title}>Welcome to PocketFlow</ThemedText>
          <ThemedText style={styles.description}>
            See your income, expenses, and monthly balance in one clear view.
            Your financial data stays on this device.
          </ThemedText>

          <View style={styles.benefits}>
            <View style={styles.benefit}>
              <SymbolView
                name="checkmark.circle.fill"
                size={18}
                tintColor="#20A66A"
              />
              <ThemedText style={styles.benefitText}>
                Track money coming in and going out
              </ThemedText>
            </View>
            <View style={styles.benefit}>
              <SymbolView name="lock.fill" size={18} tintColor="#1578E8" />
              <ThemedText style={styles.benefitText}>
                No account needed, data is stored locally
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <AnimatedPressable
            style={styles.button}
            onPress={() => router.replace("/onboarding")}
          >
            <ThemedText style={styles.buttonText}>Continue</ThemedText>
            <SymbolView name="arrow.right" size={18} tintColor="#FFFFFF" />
          </AnimatedPressable>
          <ThemedText style={styles.footerHint}>
            Set up your name, income, and expenses next
          </ThemedText>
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
    paddingHorizontal: 25,
    paddingTop: 8,
    paddingBottom: 14,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#1578E8",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  main: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 8,
  },
  illustration: {
    width: 230,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  orbit: {
    position: "absolute",
    width: 206,
    height: 206,
    borderRadius: 103,
    backgroundColor: "#1578E810",
  },
  chartIcon: {
    width: 142,
    height: 142,
    borderRadius: 46,
    backgroundColor: "#1578E818",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-7deg" }],
  },
  floatIcon: {
    position: "absolute",
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  incomeIcon: {
    top: 16,
    right: 12,
  },
  expenseIcon: {
    left: 8,
    bottom: 13,
  },
  title: {
    maxWidth: 330,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.8,
    textAlign: "center",
  },
  description: {
    maxWidth: 330,
    marginTop: 12,
    color: "#9299A5",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
  },
  benefits: {
    alignSelf: "stretch",
    gap: 15,
    marginTop: 30,
    paddingHorizontal: 6,
  },
  benefit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  benefitText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  footer: {
    gap: 13,
  },
  button: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: "#1578E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  footerHint: {
    color: "#9299A5",
    fontSize: 12,
    textAlign: "center",
  },
});

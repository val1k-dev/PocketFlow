import { Host, Picker, Text } from "@expo/ui/swift-ui";
import { pickerStyle, tag } from "@expo/ui/swift-ui/modifiers";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";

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

export default function SettingsScreen() {
  const [currency, setCurrency] = useState("EUR");
  const router = useRouter();

  const selectedCurrency =
    currencies.find((item) => item.code === currency) ?? currencies[0];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <ThemedText type="small" style={styles.title}>
              Settings
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              Manage your PocketFlow preferences
            </ThemedText>
          </View>

          <ThemedText style={styles.sectionTitle}>PREFERENCES</ThemedText>

          <ThemedView style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <SymbolView
                  name="dollarsign.circle.fill"
                  size={21}
                  tintColor="#1578E8"
                />
              </View>

              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingTitle}>Currency</ThemedText>
                <ThemedText style={styles.settingSubtitle}>
                  {selectedCurrency.name}
                </ThemedText>
              </View>

              <Host matchContents>
                <Picker
                  label={currency}
                  selection={currency}
                  modifiers={[pickerStyle("menu")]}
                  onSelectionChange={setCurrency}
                >
                  {currencies.map((item) => (
                    <Text key={item.code} modifiers={[tag(item.code)]}>
                      {item.code} — {item.name}
                    </Text>
                  ))}
                </Picker>
              </Host>
            </View>
          </ThemedView>

          <ThemedText style={styles.sectionTitle}>ACCOUNT</ThemedText>

          <Pressable
            style={styles.logoutButton}
            onPress={() => router.push("/login")}
          >
            <View style={styles.logoutIcon}>
              <SymbolView
                name="rectangle.portrait.and.arrow.right"
                size={18}
                tintColor="#E35D65"
              />
            </View>

            <ThemedText style={styles.logoutText}>Sign out</ThemedText>

            <View style={styles.logoutSpacer} />

            <SymbolView name="chevron.right" size={13} tintColor="#9299A5" />
          </Pressable>

          <ThemedText style={styles.footer}>
            PocketFlow · Version 1.0.0
          </ThemedText>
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
    width: "100%",
    alignSelf: "center",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  header: {
    gap: 5,
    paddingBottom: 32,
  },
  title: {
    textAlign: "left",
  },
  subtitle: {
    fontSize: 13,
    color: "#9299A5",
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#9299A5",
    marginBottom: 10,
    marginLeft: 4,
  },
  settingsCard: {
    borderRadius: 18,
    paddingHorizontal: 14,
    marginBottom: 28,
  },
  settingRow: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#1578E818",
    alignItems: "center",
    justifyContent: "center",
  },
  settingInfo: {
    flex: 1,
    gap: 4,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  settingSubtitle: {
    fontSize: 12,
    color: "#9299A5",
  },
  logoutButton: {
    minHeight: 64,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#E35D6510",
  },
  logoutIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#E35D6518",
    alignItems: "center",
    justifyContent: "center",
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#E35D65",
  },
  logoutSpacer: {
    flex: 1,
  },
  footer: {
    textAlign: "center",
    fontSize: 11,
    color: "#9299A5",
    paddingTop: 24,
  },
});

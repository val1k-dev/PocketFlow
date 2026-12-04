import { SymbolView } from "expo-symbols";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
    type TextInputProps,
} from "react-native";

import type { ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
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
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <SymbolView
                  name="chart.pie.fill"
                  size={25}
                  tintColor="#FFFFFF"
                />
              </View>
              <ThemedText style={styles.brandName}>PocketFlow</ThemedText>
            </View>

            <View style={styles.heading}>
              <ThemedText style={styles.headingTitle}>{title}</ThemedText>
              <ThemedText style={styles.headingSubtitle}>{subtitle}</ThemedText>
            </View>

            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

export function AuthInput({
  label,
  icon,
  ...props
}: TextInputProps & {
  label: string;
  icon: string;
}) {
  return (
    <View style={styles.inputGroup}>
      <ThemedText style={styles.inputLabel}>{label}</ThemedText>
      <View style={styles.inputContainer}>
        <SymbolView name={icon as never} size={18} tintColor="#9299A5" />
        <TextInput
          {...props}
          style={styles.input}
          placeholderTextColor="#9299A5"
          selectionColor="#1578E8"
        />
      </View>
    </View>
  );
}

export function AuthButton({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && styles.buttonPressed,
      ]}
      onPress={onPress}
    >
      <ThemedText style={styles.primaryButtonText}>{title}</ThemedText>
      <SymbolView name="arrow.right" size={17} tintColor="#FFFFFF" />
    </Pressable>
  );
}

export function AuthLink({
  text,
  link,
  onPress,
}: {
  text: string;
  link: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.linkContainer} onPress={onPress}>
      <ThemedText style={styles.linkText}>{text}</ThemedText>
      <ThemedText style={styles.linkAccent}>{link}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 25,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingTop: 35,
    paddingBottom: 35,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 55,
  },
  brandIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#1578E8",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  heading: {
    gap: 9,
    marginBottom: 32,
  },
  headingTitle: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -1,
  },
  headingSubtitle: {
    fontSize: 14,
    color: "#9299A5",
    lineHeight: 21,
  },
  inputGroup: {
    gap: 9,
    marginBottom: 19,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  inputContainer: {
    height: 55,
    borderRadius: 15,
    backgroundColor: "#9299A515",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 12,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    color: "#9299A5",
  },
  primaryButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#1578E8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 12,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  linkContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 5,
    marginTop: 25,
  },
  linkText: {
    fontSize: 13,
    color: "#9299A5",
  },
  linkAccent: {
    fontSize: 13,
    color: "#1578E8",
    fontWeight: "700",
  },
});

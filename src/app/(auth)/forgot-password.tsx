import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

import {
    AuthButton,
    AuthInput,
    AuthLink,
    AuthShell,
} from "@/components/ui/auth";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  const resetPassword = () => {
    if (!email.trim()) {
      Alert.alert("Email required", "Enter your email address.");
      return;
    }

    Alert.alert(
      "Password recovery",
      "Connect your password recovery service here.",
    );
  };

  return (
    <AuthShell
      title="Forgot password?"
      subtitle="Enter the email address associated with your account. We'll help you reset your password."
    >
      <View style={styles.iconContainer}>
        <SymbolView name="lock.rotation" size={42} tintColor="#1578E8" />
      </View>

      <AuthInput
        label="Email address"
        icon="envelope"
        placeholder="name@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />

      <AuthButton title="Send recovery link" onPress={resetPassword} />

      <AuthLink
        text="Remember your password?"
        link="Back to sign in"
        onPress={() => router.replace("/(auth)/login")}
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 82,
    height: 82,
    borderRadius: 26,
    backgroundColor: "#1578E818",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
});

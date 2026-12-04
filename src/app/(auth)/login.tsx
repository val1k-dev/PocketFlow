import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import {
    AuthButton,
    AuthInput,
    AuthLink,
    AuthShell,
} from "@/components/ui/auth";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const login = () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing information", "Enter your email and password.");
      return;
    }

    Alert.alert("Authentication", "Connect your authentication backend here.");
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue managing your finances."
    >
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

      <View style={styles.passwordGroup}>
        <AuthInput
          label="Password"
          icon="lock"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoComplete="password"
        />

        <Pressable
          style={styles.passwordToggle}
          onPress={() => setShowPassword(!showPassword)}
        >
          <SymbolView
            name={showPassword ? "eye.slash" : "eye"}
            size={18}
            tintColor="#9299A5"
          />
        </Pressable>
      </View>

      <Pressable
        style={styles.forgotButton}
        onPress={() => router.push("/(auth)/forgot-password")}
      >
        <ThemedText style={styles.forgotText}>Forgot password?</ThemedText>
      </Pressable>

      <AuthButton title="Sign in" onPress={login} />

      <AuthLink
        text="Don't have an account?"
        link="Create account"
        onPress={() => router.push("/(auth)/register")}
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  passwordGroup: {
    position: "relative",
  },
  passwordToggle: {
    position: "absolute",
    right: 15,
    top: 43,
    height: 30,
    width: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -5,
    marginBottom: 12,
    paddingVertical: 5,
  },
  forgotText: {
    fontSize: 13,
    color: "#1578E8",
    fontWeight: "600",
  },
});

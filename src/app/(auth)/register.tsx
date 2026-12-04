import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import {
    AuthButton,
    AuthInput,
    AuthLink,
    AuthShell,
} from "@/components/ui/auth";

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const register = () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Missing information", "Complete all fields.");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Weak password", "Use at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password mismatch", "Your passwords do not match.");
      return;
    }

    Alert.alert("Registration", "Connect your authentication backend here.");
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Start building better financial habits with PocketFlow."
    >
      <AuthInput
        label="Full name"
        icon="person"
        placeholder="Your name"
        value={name}
        onChangeText={setName}
        autoComplete="name"
      />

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

      <AuthInput
        label="Password"
        icon="lock"
        placeholder="At least 8 characters"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />

      <AuthInput
        label="Confirm password"
        icon="lock.fill"
        placeholder="Repeat your password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />

      <AuthButton title="Create account" onPress={register} />

      <AuthLink
        text="Already have an account?"
        link="Sign in"
        onPress={() => router.replace("/(auth)/login")}
      />
    </AuthShell>
  );
}

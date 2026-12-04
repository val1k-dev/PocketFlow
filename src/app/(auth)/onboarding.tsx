import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const slides = [
  {
    icon: "chart.pie.fill",
    title: "Take control of your money",
    description:
      "Keep all your income and expenses organized in one simple place.",
  },
  {
    icon: "chart.bar.fill",
    title: "Understand your spending",
    description:
      "See where your money goes with clear statistics and useful insights.",
  },
  {
    icon: "target",
    title: "Reach your financial goals",
    description:
      "Set budgets, track your progress and build better money habits.",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);

  const finish = async () => {
    await AsyncStorage.setItem("pocketflow_onboarding_completed", "true");
    router.replace("/(auth)/login");
  };

  const next = () => {
    if (activeSlide === slides.length - 1) {
      finish();
    } else {
      setActiveSlide((current) => current + 1);
    }
  };

  const slide = slides[activeSlide];

  return (
    <ThemedView style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <SymbolView name="chart.pie.fill" size={20} tintColor="#FFFFFF" />
          </View>
          <ThemedText style={styles.brandName}>PocketFlow</ThemedText>
        </View>

        <Pressable onPress={finish}>
          <ThemedText style={styles.skip}>Skip</ThemedText>
        </Pressable>
      </View>

      <View style={styles.main}>
        <View style={styles.illustration}>
          <View style={styles.glow} />
          <View style={styles.iconCircle}>
            <SymbolView
              name={slide.icon as never}
              size={76}
              tintColor="#1578E8"
            />
          </View>
          <View style={styles.floatingIcon}>
            <SymbolView name="arrow.up.right" size={20} tintColor="#20A66A" />
          </View>
          <View style={styles.floatingIconSecond}>
            <SymbolView name="dollarsign" size={19} tintColor="#1578E8" />
          </View>
        </View>

        <View style={styles.textContent}>
          <ThemedText style={styles.title}>{slide.title}</ThemedText>
          <ThemedText style={styles.description}>
            {slide.description}
          </ThemedText>
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.pagination}>
          {slides.map((item, index) => (
            <View
              key={item.title}
              style={[styles.dot, activeSlide === index && styles.activeDot]}
            />
          ))}
        </View>

        <Pressable style={styles.button} onPress={next}>
          <ThemedText style={styles.buttonText}>
            {activeSlide === slides.length - 1 ? "Get started" : "Continue"}
          </ThemedText>
          <SymbolView name="arrow.right" size={18} tintColor="#FFFFFF" />
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 55,
    paddingBottom: 35,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#1578E8",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 17,
    fontWeight: "800",
  },
  skip: {
    color: "#9299A5",
    fontSize: 14,
    fontWeight: "600",
  },
  main: {
    flex: 1,
    justifyContent: "center",
  },
  illustration: {
    height: 280,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  glow: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "#1578E810",
  },
  iconCircle: {
    width: 170,
    height: 170,
    borderRadius: 55,
    backgroundColor: "#1578E818",
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
  },
  floatingIcon: {
    position: "absolute",
    right: "19%",
    top: 45,
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#20A66A18",
    alignItems: "center",
    justifyContent: "center",
  },
  floatingIconSecond: {
    position: "absolute",
    left: "17%",
    bottom: 40,
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: "#1578E818",
    alignItems: "center",
    justifyContent: "center",
  },
  textContent: {
    alignItems: "center",
    gap: 13,
    paddingHorizontal: 12,
  },
  title: {
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.8,
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: "#9299A5",
    textAlign: "center",
    maxWidth: 310,
  },
  bottom: {
    gap: 28,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 7,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#9299A550",
  },
  activeDot: {
    width: 23,
    backgroundColor: "#1578E8",
  },
  button: {
    height: 56,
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
});

import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "react-native";

import { Colors } from "@/constants/theme";

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === "dark" ? "dark" : "light"];

  return (
    <>
      <NativeTabs
        backgroundColor={colors.background}
        indicatorColor={colors.backgroundElement}
        labelStyle={{ selected: { color: colors.text } }}
      >
        <NativeTabs.Trigger name="home">
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{
              default: "house",
              selected: "house.fill",
            }}
          />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="spendings">
          <NativeTabs.Trigger.Label>Spendings</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{
              default: "cart",
              selected: "cart.fill",
            }}
          />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="analytics">
          <NativeTabs.Trigger.Label>Analytics</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{
              default: "chart.bar",
              selected: "chart.bar.fill",
            }}
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="settings">
          <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{
              default: "gearshape",
              selected: "gearshape.fill",
            }}
          />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="new" role="search">
          <NativeTabs.Trigger.Label>New</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{
              default: "plus",
              selected: "plus.circle",
            }}
          />
        </NativeTabs.Trigger>
      </NativeTabs>
    </>
  );
}

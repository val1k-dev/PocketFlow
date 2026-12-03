import { Host, HStack, ScrollView, Text } from "@expo/ui/swift-ui";

export default function TestScroll() {
  return (
    <Host style={{ width: "100%", height: 100 }}>
      <ScrollView axes="horizontal">
        <HStack spacing={12}>
          {Array.from({ length: 20 }, (_, i) => (
            <Text key={i}>Expense {i + 1}</Text>
          ))}
        </HStack>
      </ScrollView>
    </Host>
  );
}

import type { SFSymbol } from "expo-symbols";

export const expenseCategories = [
  { name: "Food", icon: "cart.fill", color: "#3985F7" },
  { name: "Shopping", icon: "bag.fill", color: "#A17AF5" },
  { name: "Transport", icon: "car.fill", color: "#F5A623" },
  { name: "Subscriptions", icon: "play.rectangle.fill", color: "#E76F91" },
  { name: "Entertainment", icon: "gamecontroller.fill", color: "#8C70D6" },
  { name: "Housing", icon: "house.fill", color: "#20A66A" },
  { name: "Other", icon: "ellipsis", color: "#8C98A8" },
] satisfies { name: string; icon: SFSymbol; color: string }[];

export const incomeCategories = [
  { name: "Salary", icon: "briefcase.fill", color: "#20A66A" },
  { name: "Freelance", icon: "laptopcomputer", color: "#3985F7" },
  { name: "Gift", icon: "gift.fill", color: "#A17AF5" },
  { name: "Other", icon: "ellipsis", color: "#8C98A8" },
] satisfies { name: string; icon: SFSymbol; color: string }[];

export function getCategoryStyle(category: string, type: "income" | "expense") {
  const categories = type === "income" ? incomeCategories : expenseCategories;
  return (
    categories.find((item) => item.name === category) ?? {
      name: category,
      icon: "ellipsis" as SFSymbol,
      color: "#8C98A8",
    }
  );
}

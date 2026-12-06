import {
  Pressable,
  type PressableProps,
  type PressableStateCallbackType,
} from "react-native";

export function AnimatedPressable({
  onPressIn,
  onPressOut,
  style,
  ...props
}: PressableProps) {
  const combinedStyle = (state: PressableStateCallbackType) => [
    typeof style === "function" ? style(state) : style,
    state.pressed && styles.pressed,
  ];

  return (
    <Pressable
      {...props}
      style={combinedStyle}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
    />
  );
}

const styles = {
  pressed: {
    opacity: 0.88,
  },
};

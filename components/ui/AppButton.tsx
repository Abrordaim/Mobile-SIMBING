import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from "react-native";

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost";

const variantStyles: Record<Variant, { container: string; text: string }> = {
  primary: {
    container: "bg-blue-600 active:bg-blue-700",
    text: "text-white",
  },
  secondary: {
    container: "bg-gray-100 active:bg-gray-200",
    text: "text-gray-700",
  },
  outline: {
    container: "border border-gray-300 bg-white active:bg-gray-50",
    text: "text-gray-700",
  },
  danger: {
    container: "bg-red-600 active:bg-red-700",
    text: "text-white",
  },
  ghost: {
    container: "bg-transparent active:bg-gray-100",
    text: "text-gray-600",
  },
};

interface AppButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

export default function AppButton({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  className = "",
  style,
}: AppButtonProps) {
  const config = variantStyles[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center py-3.5 px-6 rounded-xl ${config.container} ${
        disabled ? "opacity-50" : ""
      } ${className}`}
      activeOpacity={0.8}
      style={style}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" || variant === "danger" ? "#FFF" : "#374151"} size="small" />
      ) : (
        <>
          {icon && <>{icon}</>}
          <Text
            className={`text-sm ${config.text} ${icon ? "ml-2" : ""}`}
            style={{ fontFamily: "Inter_600SemiBold" }}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

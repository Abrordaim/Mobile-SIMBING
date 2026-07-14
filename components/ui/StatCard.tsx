import React from "react";
import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native";

type ColorVariant = "blue" | "yellow" | "green" | "red" | "purple";

const colorMap: Record<ColorVariant, { bg: string; icon: string }> = {
  blue: { bg: "bg-blue-50", icon: "#2563EB" },
  yellow: { bg: "bg-yellow-50", icon: "#CA8A04" },
  green: { bg: "bg-green-50", icon: "#16A34A" },
  red: { bg: "bg-red-50", icon: "#DC2626" },
  purple: { bg: "bg-purple-50", icon: "#9333EA" },
};

interface StatCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  color: ColorVariant;
}

export default function StatCard({ icon: Icon, value, label, color }: StatCardProps) {
  const colorConfig = colorMap[color];

  return (
    <View className="bg-white rounded-xl p-4 border border-gray-200" style={{ width: 160 }}>
      <View className={`w-10 h-10 rounded-lg items-center justify-center mb-3 ${colorConfig.bg}`}>
        <Icon size={20} color={colorConfig.icon} />
      </View>
      <Text className="text-2xl text-gray-900 mb-0.5" style={{ fontFamily: "Inter_700Bold" }}>
        {value}
      </Text>
      <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_400Regular" }}>
        {label}
      </Text>
    </View>
  );
}

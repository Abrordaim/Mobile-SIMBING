import React from "react";
import { View, TextInput, Text, TextInputProps } from "react-native";
import type { LucideIcon } from "lucide-react-native";

interface InputFieldProps extends TextInputProps {
  label: string;
  icon?: LucideIcon;
  error?: string;
}

export default function InputField({ label, icon: Icon, error, ...props }: InputFieldProps) {
  return (
    <View className="mb-4">
      <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>
        {label}
      </Text>
      <View className="relative">
        {Icon && (
          <View className="absolute left-3 top-0 bottom-0 justify-center z-10">
            <Icon size={18} color="#9CA3AF" />
          </View>
        )}
        <TextInput
          className={`w-full ${Icon ? "pl-11" : "pl-4"} pr-4 py-3.5 border ${
            error ? "border-red-400" : "border-gray-300"
          } rounded-xl bg-white text-gray-900 text-sm`}
          placeholderTextColor="#9CA3AF"
          style={{ fontFamily: "Inter_400Regular" }}
          {...props}
        />
      </View>
      {error && (
        <Text className="text-red-500 text-xs mt-1" style={{ fontFamily: "Inter_400Regular" }}>
          {error}
        </Text>
      )}
    </View>
  );
}

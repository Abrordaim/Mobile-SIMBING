import React from "react";
import { View, Text } from "react-native";
import StatusBadge from "./StatusBadge";

interface SubmissionCardProps {
  chapter: string;
  title: string;
  date: string;
  lecturer: string;
  status: "approved" | "pending" | "revision" | "rejected";
  statusLabel?: string;
}

export default function SubmissionCard({
  chapter,
  title,
  date,
  lecturer,
  status,
  statusLabel,
}: SubmissionCardProps) {
  return (
    <View className="bg-white rounded-xl p-4 border border-gray-200 mb-3">
      {/* Top: chapter badge + status */}
      <View className="flex-row items-center justify-between mb-2">
        <View className="px-2 py-1 bg-gray-100 rounded">
          <Text className="text-xs text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{chapter}</Text>
        </View>
        <StatusBadge status={status} label={statusLabel} />
      </View>

      {/* Title */}
      <Text className="text-sm text-gray-900 mb-1" style={{ fontFamily: "Inter_500Medium" }}>
        {title}
      </Text>

      {/* Date */}
      <Text className="text-xs text-gray-500 mb-1" style={{ fontFamily: "Inter_400Regular" }}>
        {date}
      </Text>

      {/* Lecturer */}
      <Text className="text-xs text-blue-600" style={{ fontFamily: "Inter_400Regular" }}>
        Dosen: {lecturer}
      </Text>
    </View>
  );
}

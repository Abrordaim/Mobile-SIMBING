import React from "react";
import { View, Text } from "react-native";

type StatusType = "approved" | "pending" | "revision" | "rejected" | "completed" | "confirmed" | "cancelled";

const statusConfig: Record<StatusType, { bg: string; text: string; label: string }> = {
  approved: { bg: "bg-green-50 border-green-200", text: "text-green-700", label: "Disetujui" },
  confirmed: { bg: "bg-green-50 border-green-200", text: "text-green-700", label: "Dikonfirmasi" },
  completed: { bg: "bg-gray-100 border-gray-200", text: "text-gray-700", label: "Selesai" },
  pending: { bg: "bg-yellow-50 border-yellow-200", text: "text-yellow-700", label: "Menunggu" },
  revision: { bg: "bg-blue-50 border-blue-200", text: "text-blue-700", label: "Revisi" },
  rejected: { bg: "bg-red-50 border-red-200", text: "text-red-700", label: "Ditolak" },
  cancelled: { bg: "bg-red-50 border-red-200", text: "text-red-700", label: "Dibatalkan" },
};

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <View className={`px-2.5 py-1 rounded-full border ${config.bg}`}>
      <Text className={`text-xs font-semibold ${config.text}`} style={{ fontFamily: "Inter_600SemiBold" }}>
        {label || config.label}
      </Text>
    </View>
  );
}

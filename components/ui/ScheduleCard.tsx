import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Calendar, Clock, MapPin, Video, Pencil } from "lucide-react-native";
import StatusBadge from "./StatusBadge";

interface ScheduleCardProps {
  title: string;
  lecturer: string;
  date: string;
  time: string;
  location: string;
  status: "confirmed" | "pending" | "completed" | "cancelled";
  type: "online" | "offline";
  notes?: string;
  onEdit?: () => void;
}

export default function ScheduleCard({
  title,
  lecturer,
  date,
  time,
  location,
  status,
  type,
  notes,
  onEdit,
}: ScheduleCardProps) {
  return (
    <View className="bg-white rounded-xl p-5 border border-gray-200 mb-3">
      {/* Top row: status + type */}
      <View className="flex-row items-center justify-between mb-3">
        <StatusBadge status={status} />
        {type === "online" ? (
          <Video size={18} color="#2563EB" />
        ) : (
          <MapPin size={18} color="#16A34A" />
        )}
      </View>

      {/* Title + lecturer */}
      <Text className="text-base text-gray-900 mb-1" style={{ fontFamily: "Inter_700Bold" }}>
        {title}
      </Text>
      <Text className="text-sm text-gray-600 mb-3" style={{ fontFamily: "Inter_400Regular" }}>
        {lecturer}
      </Text>

      {/* Date, time, location */}
      <View className="space-y-1.5 mb-3">
        <View className="flex-row items-center gap-2">
          <Calendar size={14} color="#6B7280" />
          <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_400Regular" }}>{date}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Clock size={14} color="#6B7280" />
          <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_400Regular" }}>{time}</Text>
        </View>
        <View className="flex-row items-center gap-2">
          {type === "online" ? <Video size={14} color="#6B7280" /> : <MapPin size={14} color="#6B7280" />}
          <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_400Regular" }}>{location}</Text>
        </View>
      </View>

      {/* Notes */}
      {status === "cancelled" && notes ? (
        <View className="bg-orange-50 border border-orange-200 rounded-lg p-3.5 mb-3">
          <Text className="text-xs font-semibold text-orange-700 mb-1" style={{ fontFamily: "Inter_600SemiBold" }}>💬 Alasan Penolakan Dosen:</Text>
          <Text className="text-xs text-orange-600 italic" style={{ fontFamily: "Inter_400Regular" }}>{"\"" + notes + "\""}</Text>
          <Text className="text-[10px] text-orange-500 mt-1" style={{ fontFamily: "Inter_400Regular" }}>Edit jadwal di bawah untuk mengajukan ulang.</Text>
        </View>
      ) : notes ? (
        <View className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
          <Text className="text-xs text-blue-700" style={{ fontFamily: "Inter_400Regular" }}>{notes}</Text>
        </View>
      ) : null}

      {/* Edit button */}
      {onEdit && status !== "completed" && (
        <TouchableOpacity
          onPress={onEdit}
          className="flex-row items-center justify-center py-2.5 border border-gray-300 rounded-lg active:bg-gray-50"
        >
          <Pencil size={14} color="#6B7280" />
          <Text className="text-sm text-gray-700 ml-2" style={{ fontFamily: "Inter_500Medium" }}>Edit</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

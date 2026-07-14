import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity, Alert, Modal, TextInput, KeyboardAvoidingView, Platform, StatusBar } from "react-native";
import { Calendar, MapPin, Video, X, AlertCircle } from "lucide-react-native";
import ScheduleCard from "../../components/ui/ScheduleCard";
import StatusBadge from "../../components/ui/StatusBadge";
import Card from "../../components/ui/Card";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { meetingService } from "../../services/meetings";
import { getApiErrorMessage } from "../../services/api";

export default function ScheduleScreen() {
  const { role } = useAuth();
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [past, setPast] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Edit Modal State (Student)
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editType, setEditType] = useState<"online" | "offline">("offline");
  const [editNotes, setEditNotes] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Reject Modal State (Lecturer)
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectMeetingId, setRejectMeetingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const fetchMeetings = useCallback(async () => {
    try {
      const res = await meetingService.list();
      setUpcoming(res.data.data.upcoming || []);
      setPast(res.data.data.past || []);
    } catch {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchMeetings(); }, [fetchMeetings]);

  const handleConfirm = (id: number) => {
    Alert.alert(
      "Setujui Jadwal",
      "Apakah Anda yakin ingin menyetujui jadwal bimbingan ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Setujui",
          onPress: async () => {
            try {
              await meetingService.confirm(id);
              fetchMeetings();
            } catch (err: any) {
              Alert.alert("Kesalahan", getApiErrorMessage(err));
            }
          },
        },
      ]
    );
  };

  const handleCancel = (id: number) => {
    Alert.alert(
      "Batalkan Pengajuan",
      "Apakah Anda yakin ingin membatalkan pengajuan jadwal ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Ya, Batalkan",
          style: "destructive",
          onPress: async () => {
            try {
              await meetingService.cancel(id);
              fetchMeetings();
            } catch (err: any) {
              Alert.alert("Kesalahan", getApiErrorMessage(err));
            }
          },
        },
      ]
    );
  };

  // Open Edit Modal
  const openEdit = (m: any) => {
    setSelectedMeetingId(m.id);
    setEditTitle(m.title);
    setEditDate(m.date);
    setEditTime(m.time);
    setEditLocation(m.location);
    setEditType(m.type);
    setEditNotes(m.notes || "");
    setShowEditModal(true);
  };

  // Submit Edit Form
  const handleUpdate = async () => {
    if (!selectedMeetingId) return;
    if (!editTitle.trim()) {
      Alert.alert("Input Tidak Valid", "Judul bimbingan wajib diisi.");
      return;
    }
    if (!editDate.trim()) {
      Alert.alert("Input Tidak Valid", "Tanggal wajib diisi.");
      return;
    }
    // Simple Date validation check (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(editDate.trim())) {
      Alert.alert("Input Tidak Valid", "Format tanggal harus YYYY-MM-DD (Contoh: 2026-06-19).");
      return;
    }
    if (!editTime.trim()) {
      Alert.alert("Input Tidak Valid", "Waktu mulai wajib diisi.");
      return;
    }
    // Simple Time validation check (HH:MM)
    const timeRegex = /^\d{2}:\d{2}$/;
    if (!timeRegex.test(editTime.trim())) {
      Alert.alert("Input Tidak Valid", "Format waktu harus HH:MM (Contoh: 10:00).");
      return;
    }
    if (!editLocation.trim()) {
      Alert.alert("Input Tidak Valid", "Lokasi wajib diisi.");
      return;
    }

    setEditSubmitting(true);
    try {
      await meetingService.update(selectedMeetingId, {
        title: editTitle.trim(),
        date: editDate.trim(),
        time_start: editTime.trim(),
        location: editLocation.trim(),
        type: editType,
        notes: editNotes.trim() || null,
      });
      setShowEditModal(false);
      fetchMeetings();
    } catch (err: any) {
      Alert.alert("Kesalahan", getApiErrorMessage(err));
    } finally {
      setEditSubmitting(false);
    }
  };

  // Open Reject Modal
  const openReject = (id: number) => {
    setRejectMeetingId(id);
    setRejectReason("");
    setShowRejectModal(true);
  };

  // Submit Rejection
  const handleRejectSubmit = async () => {
    if (!rejectMeetingId) return;
    if (!rejectReason.trim() || rejectReason.trim().length < 5) {
      Alert.alert("Input Tidak Valid", "Alasan penolakan minimal 5 karakter.");
      return;
    }

    setRejectSubmitting(true);
    try {
      await meetingService.reject(rejectMeetingId, rejectReason.trim());
      setShowRejectModal(false);
      fetchMeetings();
    } catch (err: any) {
      Alert.alert("Kesalahan", getApiErrorMessage(err));
    } finally {
      setRejectSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center" edges={['top']}>
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'left', 'right']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchMeetings(); }} colors={["#2563EB"]} />}>
        <View className="px-5 pt-2 pb-6">
          <View className="mb-6">
            <Text className="text-2xl text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Manajemen Jadwal</Text>
            <Text className="text-gray-600 mt-1" style={{ fontFamily: "Inter_400Regular" }}>
              Kelola jadwal bimbingan {role === "lecturer" ? "dengan mahasiswa" : "dengan dosen pembimbing"}
            </Text>
          </View>

          {/* Upcoming */}
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Jadwal Mendatang</Text>
            <View className="px-3 py-1 bg-blue-50 rounded-full">
              <Text className="text-xs text-blue-700" style={{ fontFamily: "Inter_500Medium" }}>{upcoming.length} Jadwal</Text>
            </View>
          </View>

          {upcoming.length === 0 && (
            <Card className="items-center py-6 mb-4">
              <Calendar size={32} color="#D1D5DB" />
              <Text className="text-gray-500 mt-2" style={{ fontFamily: "Inter_400Regular" }}>Tidak ada jadwal mendatang.</Text>
            </Card>
          )}

          {upcoming.map((m) => (
            <View key={m.id} className="mb-3">
              <ScheduleCard
                title={m.title}
                lecturer={m.person}
                date={m.date}
                time={m.time}
                location={m.location}
                status={m.status}
                type={m.type}
                notes={m.notes || undefined}
                onEdit={role === "student" ? () => openEdit(m) : undefined}
              />
              {/* Lecturer actions */}
              {role === "lecturer" && m.status === "pending" && (
                <View className="flex-row gap-2 mt-1 px-1">
                  <TouchableOpacity onPress={() => handleConfirm(m.id)} className="flex-1 bg-green-600 py-2.5 rounded-xl items-center">
                    <Text className="text-xs text-white font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Setujui</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => openReject(m.id)} className="flex-1 bg-red-50 border border-red-200 py-2.5 rounded-xl items-center">
                    <Text className="text-xs text-red-600 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Tolak</Text>
                  </TouchableOpacity>
                </View>
              )}
              {/* Student cancel */}
              {role === "student" && m.status === "pending" && (
                <TouchableOpacity onPress={() => handleCancel(m.id)} className="mt-1 px-1">
                  <View className="bg-red-50 border border-red-200 py-2.5 rounded-xl items-center">
                    <Text className="text-xs text-red-600 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Batalkan</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          ))}

          {/* Past */}
          <View className="flex-row items-center justify-between mb-4 mt-4">
            <Text className="text-lg text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Riwayat Jadwal</Text>
            <View className="px-3 py-1 bg-gray-100 rounded-full">
              <Text className="text-xs text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{past.length} Jadwal</Text>
            </View>
          </View>

          {past.length > 0 ? (
            <Card>
              {past.map((m, i) => (
                <View key={m.id} className={`py-4 ${i > 0 ? "border-t border-gray-100" : ""}`}>
                  <View className="flex-row items-start justify-between mb-2">
                    <View className="flex-1 mr-2">
                      <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_500Medium" }}>{m.title}</Text>
                      <Text className="text-xs text-gray-500 mt-0.5" style={{ fontFamily: "Inter_400Regular" }}>{m.person}</Text>
                    </View>
                    <StatusBadge status={m.status} />
                  </View>
                  <View className="flex-row items-center gap-4">
                    <View className="flex-row items-center gap-1">
                      <Calendar size={12} color="#9CA3AF" />
                      <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_400Regular" }}>{m.date}</Text>
                    </View>
                    <View className="flex-row items-center gap-1">
                      {m.type === "online" ? <Video size={12} color="#9CA3AF" /> : <MapPin size={12} color="#9CA3AF" />}
                      <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_400Regular" }}>{m.location}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </Card>
          ) : (
            <Card className="items-center py-6">
              <Text className="text-gray-500" style={{ fontFamily: "Inter_400Regular" }}>Belum ada riwayat jadwal.</Text>
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Edit Schedule Modal (Student) */}
      <Modal visible={showEditModal} animationType="slide" transparent={false} statusBarTranslucent onRequestClose={() => setShowEditModal(false)}>
        <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
          <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
            <View className="flex-row items-center justify-between p-5 border-b border-gray-100">
              <View>
                <Text className="text-lg text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Edit Jadwal Bimbingan</Text>
                <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: "Inter_400Regular" }}>Perbarui tanggal, waktu, atau lokasi bimbingan</Text>
              </View>
              <TouchableOpacity onPress={() => setShowEditModal(false)} className="p-2 bg-gray-100 rounded-full">
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
              {/* Form Title */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Judul Konsultasi <Text className="text-red-500">*</Text></Text>
                <TextInput value={editTitle} onChangeText={setEditTitle} placeholder="Contoh: Bimbingan BAB 4 - Implementasi Sistem"
                  className="px-4 py-3 border border-gray-300 rounded-xl bg-white text-sm text-gray-900" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
              </View>

              {/* Form Date */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Tanggal <Text className="text-red-500">*</Text></Text>
                <TextInput value={editDate} onChangeText={setEditDate} placeholder="Format: YYYY-MM-DD (Contoh: 2026-06-19)"
                  className="px-4 py-3 border border-gray-300 rounded-xl bg-white text-sm text-gray-900" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
              </View>

              {/* Form Time */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Waktu Mulai <Text className="text-red-500">*</Text></Text>
                <TextInput value={editTime} onChangeText={setEditTime} placeholder="Format: HH:MM (Contoh: 10:00)"
                  className="px-4 py-3 border border-gray-300 rounded-xl bg-white text-sm text-gray-900" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
                <Text className="text-[10px] text-gray-400 mt-1" style={{ fontFamily: "Inter_400Regular" }}>Sesi berdurasi 1 jam (waktu selesai dihitung otomatis)</Text>
              </View>

              {/* Form Location */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Lokasi <Text className="text-red-500">*</Text></Text>
                <TextInput value={editLocation} onChangeText={setEditLocation} placeholder="Contoh: Ruang Dosen 301 atau Link Zoom"
                  className="px-4 py-3 border border-gray-300 rounded-xl bg-white text-sm text-gray-900" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
              </View>

              {/* Form Type (online/offline) */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Tipe Pertemuan <Text className="text-red-500">*</Text></Text>
                <View className="flex-row gap-2 bg-gray-100 p-1 rounded-xl">
                  <TouchableOpacity onPress={() => setEditType("offline")} className={`flex-1 py-2.5 rounded-lg items-center ${editType === "offline" ? "bg-white shadow-sm" : ""}`}
                    style={editType === "offline" ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}>
                    <Text className={`text-xs font-semibold ${editType === "offline" ? "text-blue-600" : "text-gray-500"}`}>Offline (Tatap Muka)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setEditType("online")} className={`flex-1 py-2.5 rounded-lg items-center ${editType === "online" ? "bg-white shadow-sm" : ""}`}
                    style={editType === "online" ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}>
                    <Text className={`text-xs font-semibold ${editType === "online" ? "text-blue-600" : "text-gray-500"}`}>Online (Virtual)</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Form Notes */}
              <View className="mb-6">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Catatan <Text className="text-gray-400 font-normal">(opsional)</Text></Text>
                <TextInput value={editNotes} onChangeText={setEditNotes} placeholder="Tulis catatan tambahan untuk dosen..." multiline numberOfLines={3}
                  className="px-4 py-3 border border-gray-300 rounded-xl bg-white text-sm text-gray-900 min-h-[80px]" textAlignVertical="top" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
              </View>

              {/* Warning box */}
              <View className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 mb-6 flex-row gap-2">
                <AlertCircle size={16} color="#D97706" style={{ marginTop: 2 }} />
                <Text className="text-xs text-yellow-700 flex-1 leading-4" style={{ fontFamily: "Inter_500Medium" }}>
                  Setelah diedit, status jadwal akan direset kembali ke <Text style={{ fontFamily: "Inter_700Bold" }}>Menunggu Konfirmasi</Text> dari Dosen.
                </Text>
              </View>

              {/* Buttons */}
              <View className="flex-row gap-3">
                <TouchableOpacity onPress={handleUpdate} disabled={editSubmitting}
                  className="flex-1 bg-blue-600 py-3 rounded-xl items-center justify-center flex-row gap-2" style={{ opacity: editSubmitting ? 0.7 : 1 }}>
                  {editSubmitting ? <ActivityIndicator size="small" color="#ffffff" /> : (
                    <Text className="text-sm text-white font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Simpan Perubahan</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setShowEditModal(false)} className="px-5 py-3 border border-gray-300 rounded-xl items-center justify-center">
                  <Text className="text-sm text-gray-700 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Batal</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Rejection Modal (Lecturer) */}
      <Modal visible={showRejectModal} animationType="fade" transparent={true} statusBarTranslucent onRequestClose={() => setShowRejectModal(false)}>
        <View className="flex-1 bg-black/50 justify-center p-5">
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <View className="bg-white rounded-2xl p-5 shadow-xl">
              <View className="flex-row items-center justify-between mb-4 pb-3 border-b border-gray-100">
                <View className="flex-row items-center gap-2">
                  {/* <View className="w-8 h-8 bg-red-50 rounded-lg items-center justify-center">
                    <X size={16} color="#EF4444" />
                  </View> */}
                  <View className="flex-1">
                    <Text className="text-base text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Tolak Jadwal</Text>
                    <Text className="text-[10px] text-gray-500" style={{ fontFamily: "Inter_400Regular" }}>Berikan alasan penolakan untuk mahasiswa</Text>
                  </View>
                </View>
                {/* <TouchableOpacity onPress={() => setShowRejectModal(false)} className="p-1 bg-gray-100 rounded-full">
                  <X size={16} color="#6B7280" />
                </TouchableOpacity> */}
              </View>

              <View className="mb-4">
                <Text className="text-xs font-semibold text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Alasan Penolakan <Text className="text-red-500">*</Text></Text>
                <TextInput value={rejectReason} onChangeText={setRejectReason} placeholder="Contoh: Saya ada rapat dinas pada jam tersebut. Silahkan ganti ke hari esok." multiline numberOfLines={4}
                  className="px-4 py-3 border border-gray-300 rounded-xl bg-white text-sm text-gray-900 min-h-[90px]" textAlignVertical="top" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
                <Text className="text-[10px] text-gray-400 mt-1" style={{ fontFamily: "Inter_400Regular" }}>{rejectReason.length}/500 karakter (minimal 5 karakter)</Text>
              </View>

              {/* Info email */}
              <View className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-4 flex-row gap-2">
                <AlertCircle size={16} color="#2563EB" style={{ marginTop: 2 }} />
                <Text className="text-xs text-blue-700 flex-1 leading-4" style={{ fontFamily: "Inter_500Medium" }}>
                  Alasan ini akan otomatis terkirim ke email mahasiswa bersangkutan.
                </Text>
              </View>

              {/* Action Buttons */}
              <View className="flex-row gap-3">
                <TouchableOpacity onPress={handleRejectSubmit} disabled={rejectSubmitting || rejectReason.trim().length < 5}
                  className="flex-1 bg-red-600 py-3 rounded-xl items-center justify-center flex-row gap-2" style={{ opacity: (rejectSubmitting || rejectReason.trim().length < 5) ? 0.6 : 1 }}>
                  {rejectSubmitting ? <ActivityIndicator size="small" color="#ffffff" /> : (
                    <Text className="text-sm text-white font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Konfirmasi Penolakan</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setShowRejectModal(false)} className="px-5 py-3 border border-gray-300 rounded-xl items-center justify-center">
                  <Text className="text-sm text-gray-700 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Batal</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

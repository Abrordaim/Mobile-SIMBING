import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, KeyboardAvoidingView, Platform, StyleSheet, StatusBar, Dimensions, ActivityIndicator, RefreshControl } from "react-native";
import { FileText, Clock, CheckCircle, AlertCircle, TrendingUp, Calendar, ChevronRight, Users, ArrowRight, Plus, X, Upload, Send, MapPin, Video, ChevronDown } from "lucide-react-native";
import StatusBadge from "../../components/ui/StatusBadge";
import Card from "../../components/ui/Card";
import AppButton from "../../components/ui/AppButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { dashboardService } from "../../services/dashboard";
import { submissionService } from "../../services/submissions";
import { getApiErrorMessage } from "../../services/api";
import * as DocumentPicker from "expo-document-picker";
import { useRouter } from "expo-router";


const chapters = ["BAB 1 - Pendahuluan", "BAB 2 - Tinjauan Pustaka", "BAB 3 - Metodologi Penelitian", "BAB 4 - Implementasi Sistem", "BAB 5 - Hasil dan Pembahasan", "BAB 6 - Kesimpulan dan Saran", "Proposal", "Draft Lengkap"];

export default function DashboardScreen() {
  const { user, role } = useAuth();
  const isLecturer = role === "lecturer";

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Submission modal state
  const [isModalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [chapter, setChapter] = useState("");
  const [description, setDescription] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [meetingType, setMeetingType] = useState("offline");
  const [showChapters, setShowChapters] = useState(false);
  const [showSupervisors, setShowSupervisors] = useState(false);
  const [selectedSupervisor, setSelectedSupervisor] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setError("");
      const response = isLecturer
        ? await dashboardService.getLecturerDashboard()
        : await dashboardService.getStudentDashboard();

      setData(response.data.data);
      
    } catch (err: any) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isLecturer]);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  const onRefresh = () => { setRefreshing(true); fetchDashboard(); };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      setSelectedFile(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !meetingDate || !meetingTime) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      if (chapter) formData.append("chapter", chapter);
      if (description) formData.append("description", description);
      formData.append("meeting_date", meetingDate);
      formData.append("meeting_time", meetingTime);
      formData.append("meeting_type", meetingType);
      if (selectedSupervisor) formData.append("supervision_id", selectedSupervisor.id.toString());
      if (selectedFile) {
        formData.append("file", { uri: selectedFile.uri, name: selectedFile.name, type: selectedFile.mimeType || "application/pdf" } as any);
      }
      await submissionService.create(formData);
      setModalVisible(false);
      setTitle(""); setChapter(""); setDescription(""); setMeetingDate(""); setMeetingTime("");
      setSelectedFile(null); setSelectedSupervisor(null); setMeetingType("offline");
      fetchDashboard();
    } catch (err: any) {
      alert(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center" edges={['top']}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="text-gray-500 mt-3" style={{ fontFamily: "Inter_400Regular" }}>Memuat dashboard...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center px-6" edges={['top']}>
        <Text className="text-red-600 text-center mb-4" style={{ fontFamily: "Inter_500Medium" }}>{error}</Text>
        <AppButton title="Coba Lagi" onPress={() => { setLoading(true); fetchDashboard(); }} />
      </SafeAreaView>
    );
  }

  const greeting = isLecturer ? data?.lecturerName : data?.studentName;

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'left', 'right']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#2563EB"]} />}>
        <View className="px-5 pt-2 pb-6">
          <View className="mb-6">
            <Text className="text-2xl text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>
              {isLecturer ? "Dashboard Dosen" : "Dashboard Mahasiswa"}
            </Text>
            <Text className="text-gray-600 mt-1" style={{ fontFamily: "Inter_400Regular" }}>
              Selamat datang kembali, {greeting}
            </Text>
          </View>

          {!isLecturer && data && <StudentContent data={data} />}
          {isLecturer && data && <LecturerContent data={data} />}
        </View>
      </ScrollView>

      {/* FAB for student */}
      {!isLecturer && (
        <TouchableOpacity onPress={() => setModalVisible(true)}
          className="absolute bottom-6 right-6 w-14 h-14 bg-blue-600 rounded-full items-center justify-center"
          style={{ elevation: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84 }}>
          <Plus size={24} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* Submission Modal */}
      <Modal visible={isModalVisible} animationType="slide" transparent={false} statusBarTranslucent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <View className="flex-row items-center justify-between p-5 border-b border-gray-100">
              <View>
                <Text className="text-lg text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Pengajuan Bimbingan</Text>
                <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: "Inter_400Regular" }}>Kirim dokumen skripsi baru</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} className="p-2 bg-gray-100 rounded-full">
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
              {/* Supervisor selector */}
              {data?.supervisorOptions?.length > 0 && (
                <View className="mb-4">
                  <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Dosen Pembimbing <Text className="text-red-500">*</Text></Text>
                  <TouchableOpacity onPress={() => setShowSupervisors(!showSupervisors)} className="flex-row items-center justify-between px-4 py-3.5 border border-gray-300 rounded-xl bg-white">
                    <Text className={`text-sm ${selectedSupervisor ? "text-gray-900" : "text-gray-400"}`} style={{ fontFamily: "Inter_400Regular" }}>
                      {selectedSupervisor ? selectedSupervisor.name : "Pilih Dosen Pembimbing"}
                    </Text>
                    <ChevronDown size={16} color="#9CA3AF" />
                  </TouchableOpacity>
                  {showSupervisors && (
                    <View className="border border-gray-200 rounded-xl mt-1 bg-white overflow-hidden">
                      {data.supervisorOptions.map((s: any) => (
                        <TouchableOpacity key={s.id} onPress={() => { setSelectedSupervisor(s); setShowSupervisors(false); }}
                          className={`px-4 py-3 border-b border-gray-100 ${selectedSupervisor?.id === s.id ? "bg-blue-50" : ""}`}>
                          <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_500Medium" }}>{s.name}</Text>
                          <Text className="text-xs text-gray-500" style={{ fontFamily: "Inter_400Regular" }}>{s.department}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {/* Title */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Judul Bimbingan <Text className="text-red-500">*</Text></Text>
                <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Bimbingan BAB 4 - Implementasi Sistem"
                  className="px-4 py-3.5 border border-gray-300 rounded-xl bg-white text-sm text-gray-900" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
              </View>

              {/* Chapter */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Bab/Bagian <Text className="text-red-500">*</Text></Text>
                <TouchableOpacity onPress={() => setShowChapters(!showChapters)} className="flex-row items-center justify-between px-4 py-3.5 border border-gray-300 rounded-xl bg-white">
                  <Text className={`text-sm ${chapter ? "text-gray-900" : "text-gray-400"}`} style={{ fontFamily: "Inter_400Regular" }}>{chapter || "Pilih Bab"}</Text>
                  <ChevronDown size={16} color="#9CA3AF" />
                </TouchableOpacity>
                {showChapters && (
                  <View className="border border-gray-200 rounded-xl mt-1 bg-white overflow-hidden max-h-48">
                    <ScrollView nestedScrollEnabled>
                      {chapters.map((c, i) => (
                        <TouchableOpacity key={i} onPress={() => { setChapter(c); setShowChapters(false); }}
                          className={`px-4 py-3 border-b border-gray-100 ${chapter === c ? "bg-blue-50" : ""}`}>
                          <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_400Regular" }}>{c}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              {/* Description */}
              <View className="mb-4">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Deskripsi/Catatan</Text>
                <TextInput value={description} onChangeText={setDescription} placeholder="Tambahkan catatan..."
                  multiline numberOfLines={4} textAlignVertical="top"
                  className="px-4 py-3 border border-gray-300 rounded-xl bg-white text-sm text-gray-900 min-h-[100px]" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
              </View>

              {/* Meeting schedule */}
              <View className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
                <View className="flex-row items-center gap-2 mb-3">
                  <Calendar size={18} color="#2563EB" />
                  <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_500Medium" }}>Jadwal Konsultasi <Text className="text-red-500">*</Text></Text>
                </View>
                <View className="flex-row gap-3 mb-3">
                  <View className="flex-1">
                    <TextInput value={meetingDate} onChangeText={setMeetingDate} placeholder="YYYY-MM-DD"
                      className="px-3 py-3 border border-gray-300 rounded-xl bg-white text-sm" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
                  </View>
                  <View className="flex-1">
                    <TextInput value={meetingTime} onChangeText={setMeetingTime} placeholder="HH:MM"
                      className="px-3 py-3 border border-gray-300 rounded-xl bg-white text-sm" placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }} />
                  </View>
                </View>
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Tipe Konsultasi</Text>
                <View className="flex-row gap-3">
                  {[{ val: "offline", label: "Offline", ic: MapPin }, { val: "online", label: "Online", ic: Video }].map((t) => (
                    <TouchableOpacity key={t.val} onPress={() => setMeetingType(t.val)}
                      className={`flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-xl border-2 ${meetingType === t.val ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"}`}>
                      <t.ic size={14} color={meetingType === t.val ? "#2563EB" : "#6B7280"} />
                      <Text className={`text-xs ${meetingType === t.val ? "text-blue-700" : "text-gray-700"}`} style={{ fontFamily: "Inter_500Medium" }}>{t.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* File upload */}
              <View className="mb-5">
                <Text className="text-sm text-gray-700 mb-2" style={{ fontFamily: "Inter_500Medium" }}>Upload Dokumen <Text className="text-red-500">*</Text></Text>
                {!selectedFile ? (
                  <TouchableOpacity onPress={pickDocument} className="border-2 border-dashed border-gray-300 rounded-xl py-8 items-center bg-gray-50">
                    <Upload size={32} color="#9CA3AF" />
                    <Text className="text-sm text-gray-600 mt-2" style={{ fontFamily: "Inter_600SemiBold" }}>Klik untuk upload</Text>
                    <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: "Inter_400Regular" }}>PDF, DOC, DOCX (Maks. 10MB)</Text>
                  </TouchableOpacity>
                ) : (
                  <View className="flex-row items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <View className="flex-row items-center gap-3 flex-1">
                      <FileText size={24} color="#2563EB" />
                      <View className="flex-1">
                        <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_500Medium" }}>{selectedFile.name}</Text>
                        <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_400Regular" }}>{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => setSelectedFile(null)} className="p-2">
                      <Text className="text-gray-600 text-lg">✕</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <AppButton title="Kirim Pengajuan" onPress={handleSubmit} loading={submitting} icon={<Send size={16} color="#FFF" />} />
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function StudentContent({ data }: { data: any }) {
  const router = useRouter();
  const statusMap: Record<string, "approved" | "revision" | "pending" | "rejected"> = {
    success: "approved", warning: "revision", pending: "pending", error: "rejected",
  };

  // const getStatIcon = (iconName: string) => {
  //   switch (iconName) {
  //     case 'file-text': return FileText;
  //     case 'clock': return Clock;
  //     case 'check-circle': return CheckCircle;
  //     case 'alert-circle': return AlertCircle;
  //     case 'users': return Users;
  //     default: return FileText;
  //   }
  // };

  // const getStatColors = (colorName: string) => {
  //   switch (colorName) {
  //     case 'blue': return { bg: 'bg-blue-50', text: '#2563EB' };
  //     case 'yellow': return { bg: 'bg-yellow-50', text: '#CA8A04' };
  //     case 'green': return { bg: 'bg-green-50', text: '#16A34A' };
  //     case 'red': return { bg: 'bg-red-50', text: '#DC2626' };
  //     case 'purple': return { bg: 'bg-purple-50', text: '#9333EA' };
  //     default: return { bg: 'bg-gray-50', text: '#6B7280' };
  //   }
  // };

  return (
    <>
      {/* Stats Grid */}
      {/* {data.stats && data.stats.length > 0 && (
        <View className="flex-row flex-wrap justify-between mb-2">
          {data.stats.map((stat: any, index: number) => {
            const Icon = getStatIcon(stat.icon);
            const colors = getStatColors(stat.color);
            return (
              <View key={index} className="w-[48%] bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm" style={{ elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 }}>
                <View className={`w-10 h-10 rounded-xl mb-3 items-center justify-center ${colors.bg}`}>
                  <Icon size={20} color={colors.text} />
                </View>
                <Text className="text-2xl text-gray-900 mb-1" style={{ fontFamily: "Inter_700Bold" }}>{stat.value}</Text>
                <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_500Medium" }}>{stat.label}</Text>
              </View>
            );
          })}
        </View>
      )} */}
      
      <View className="bg-white rounded-2xl p-5 mb-5 border border-gray-100 shadow-sm" style={{ elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 }}>
        <View className="flex-row items-center justify-between mb-5">
          <Text className="text-lg text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Progress Skripsi</Text>
          <TrendingUp size={20} color="#2563EB" />
        </View>
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>Overall Progress</Text>
          <Text className="text-sm text-blue-600" style={{ fontFamily: "Inter_700Bold" }}>{data.thesisProgress}%</Text>
        </View>
        <View className="w-full h-2.5 bg-gray-100 rounded-full mb-5">
          <View className="h-2.5 bg-blue-600 rounded-full" style={{ width: `${data.thesisProgress}%` }} />
        </View>
        <View className="flex-row gap-3">
          <View className="flex-1 bg-gray-50 rounded-xl p-3.5 border border-gray-100">
            <Text className="text-xs text-gray-500 mb-1" style={{ fontFamily: "Inter_500Medium" }}>Judul Skripsi</Text>
            <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_600SemiBold" }} numberOfLines={3}>{data.thesisTitle}</Text>
          </View>
          <View className="flex-1 bg-gray-50 rounded-xl p-3.5 border border-gray-100">
            <Text className="text-xs text-gray-500 mb-1" style={{ fontFamily: "Inter_500Medium" }}>Dosen Pembimbing</Text>
            <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_600SemiBold" }} numberOfLines={3}>{data.supervisorNames}</Text>
          </View>
        </View>
      </View>

      {/* This week meetings */}
      <View className="bg-white rounded-2xl p-5 mb-5 border border-gray-100 shadow-sm" style={{ elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 }}>
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center gap-2">
            <Calendar size={20} color="#2563EB" />
            <Text className="text-lg text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Jadwal Minggu Ini</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/schedule")}>
            <Text className="text-sm text-blue-600" style={{ fontFamily: "Inter_600SemiBold" }}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>
        {data.thisWeekMeetings?.length > 0 ? (
          data.thisWeekMeetings.map((m: any) => (
            <View key={m.id} className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-3">
              <View className="flex-row items-start justify-between mb-3">
                <Text className="text-sm text-gray-900 flex-1 mr-2" style={{ fontFamily: "Inter_600SemiBold" }}>{m.title}</Text>
                <View className={`px-2.5 py-1 rounded-full ${m.status === 'confirmed' ? 'bg-green-100' : 'bg-yellow-100'}`}>
                  <Text className={`text-xs ${m.status === 'confirmed' ? 'text-green-700' : 'text-yellow-700'}`} style={{ fontFamily: "Inter_600SemiBold" }}>
                    {m.status === 'confirmed' ? 'Dikonfirmasi' : 'Menunggu'}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center gap-4">
                <View className="flex-row items-center gap-1.5">
                  <Calendar size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{m.date}</Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <Clock size={14} color="#6B7280" />
                  <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{m.time}</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View className="items-center py-6">
            <Calendar size={32} color="#D1D5DB" />
            <Text className="text-gray-500 mt-2 text-center text-sm" style={{ fontFamily: "Inter_500Medium" }}>Tidak ada jadwal minggu ini</Text>
          </View>
        )}
      </View>

      {/* Recent activities */}
      {data.recentActivities?.length > 0 && (
        <View className="bg-white rounded-2xl p-5 mb-5 border border-gray-100 shadow-sm" style={{ elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 }}>
          <Text className="text-lg text-gray-900 mb-4" style={{ fontFamily: "Inter_700Bold" }}>Aktivitas Terbaru</Text>
          {data.recentActivities.map((a: any) => (
            <View key={a.id} className="border border-gray-100 rounded-xl p-4 mb-3 bg-white">
              <View className="flex-row items-start justify-between mb-2">
                <Text className="text-sm text-gray-900 flex-1 mr-2" style={{ fontFamily: "Inter_600SemiBold" }}>{a.title}</Text>
                <StatusBadge status={statusMap[a.type] || "pending"} label={a.status} />
              </View>
              <Text className="text-xs text-gray-500 mb-3" style={{ fontFamily: "Inter_400Regular" }}>{a.date}</Text>
              {a.feedback ? (
                <View className="bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                  <Text className="text-sm text-gray-800" style={{ fontFamily: "Inter_400Regular" }}>
                    <Text style={{ fontFamily: "Inter_600SemiBold" }}>Feedback: </Text>{a.feedback}
                  </Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}

      {data.recentActivities?.length === 0 && (
        <Card className="mb-4 items-center py-8">
          <FileText size={40} color="#D1D5DB" />
          <Text className="text-gray-500 mt-3 text-center" style={{ fontFamily: "Inter_500Medium" }}>Belum ada aktivitas.{"\n"}Mulai dengan mengajukan bimbingan!</Text>
        </Card>
      )}
    </>
  );
}

function LecturerContent({ data }: { data: any }) {
  const router = useRouter();

  const getStatIcon = (iconName: string) => {
    switch (iconName) {
      case 'file-text': return FileText;
      case 'clock': return Clock;
      case 'check-circle': return CheckCircle;
      case 'users': return Users;
      default: return FileText;
    }
  };

  const getStatColors = (colorName: string) => {
    switch (colorName) {
      case 'blue': return { bg: 'bg-blue-50', text: '#2563EB' };
      case 'yellow': return { bg: 'bg-yellow-50', text: '#CA8A04' };
      case 'green': return { bg: 'bg-green-50', text: '#16A34A' };
      case 'purple': return { bg: 'bg-purple-50', text: '#9333EA' };
      default: return { bg: 'bg-gray-50', text: '#6B7280' };
    }
  };

  return (
    <>
      {/* Stats Grid */}
      {data.stats && data.stats.length > 0 && (
        <View className="flex-row flex-wrap justify-between mb-2">
          {data.stats.map((stat: any, index: number) => {
            const Icon = getStatIcon(stat.icon);
            const colors = getStatColors(stat.color);
            return (
              <View key={index} className="w-[48%] bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm" style={{ elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 }}>
                <View className={`w-10 h-10 rounded-xl mb-3 items-center justify-center ${colors.bg}`}>
                  <Icon size={20} color={colors.text} />
                </View>
                <Text className="text-2xl text-gray-900 mb-1" style={{ fontFamily: "Inter_700Bold" }}>{stat.value}</Text>
                <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_500Medium" }}>{stat.label}</Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Reminder Card */}
      <View className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-5"
        style={{ shadowColor: "#3B82F6", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 }}>
        <Text className="text-lg text-gray-900 mb-2" style={{ fontFamily: "Inter_700Bold" }}>Reminder</Text>
        {data.thisWeekMeetingsCount > 0 ? (
          <Text className="text-sm text-gray-700 mb-4" style={{ fontFamily: "Inter_400Regular" }}>
            Anda memiliki <Text style={{ fontFamily: "Inter_700Bold" }}>{data.thisWeekMeetingsCount}</Text> konsultasi yang dikonfirmasi minggu ini.
          </Text>
        ) : (
          <Text className="text-sm text-gray-700 mb-4" style={{ fontFamily: "Inter_400Regular" }}>
            Tidak ada konsultasi terjadwal minggu ini.
          </Text>
        )}
        <TouchableOpacity onPress={() => router.push("/schedule")} className="flex-row items-center">
          <Text className="text-sm text-blue-600" style={{ fontFamily: "Inter_600SemiBold" }}>Lihat Jadwal →</Text>
        </TouchableOpacity>
      </View>

      {/* Mahasiswa Bimbingan */}
      <View className="bg-white rounded-2xl p-5 mb-5 border border-gray-100 shadow-sm" style={{ elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 }}>
        <Text className="text-lg text-gray-900 mb-4" style={{ fontFamily: "Inter_700Bold" }}>Mahasiswa Bimbingan</Text>
        {data.students?.length === 0 && (
          <Text className="text-gray-500 text-center py-4" style={{ fontFamily: "Inter_400Regular" }}>Belum ada mahasiswa bimbingan.</Text>
        )}
        {data.students?.map((s: any) => (
          <View key={s.id} className="border border-gray-200 rounded-2xl p-5 mb-4 bg-white" style={{ elevation: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.02, shadowRadius: 2 }}>
            <View className="flex-row items-start justify-between mb-2.5">
              <View className="flex-1 mr-2">
                <View className="flex-row items-center gap-2 mb-1.5 flex-wrap">
                  <Text className="text-base text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>{s.name}</Text>
                  <View className="px-2 py-0.5 bg-gray-100 rounded-full">
                    <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_500Medium" }}>{s.nim}</Text>
                  </View>
                </View>
                <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_400Regular" }} numberOfLines={2}>{s.title}</Text>
              </View>
              {s.pending > 0 && (
                <View className="px-2.5 py-1 bg-red-50 border border-red-200 rounded-full">
                  <Text className="text-xs text-red-700" style={{ fontFamily: "Inter_600SemiBold" }}>{s.pending} perlu review</Text>
                </View>
              )}
            </View>
            <View className="flex-row items-center gap-4 my-2.5">
              <View className="flex-1">
                <View className="flex-row justify-between mb-1">
                  <Text className="text-xs text-gray-500" style={{ fontFamily: "Inter_500Medium" }}>Progress</Text>
                  <Text className="text-xs text-blue-600" style={{ fontFamily: "Inter_700Bold" }}>{s.progress}%</Text>
                </View>
                <View className="w-full h-2 bg-gray-100 rounded-full">
                  <View className="h-2 bg-blue-600 rounded-full" style={{ width: `${s.progress}%` }} />
                </View>
              </View>
            </View>
            <View className="flex-row items-center justify-between gap-2 mt-4 pt-3.5 border-t border-gray-100">
              <Text className="text-xs text-gray-400" style={{ fontFamily: "Inter_400Regular" }}>Aktivitas terakhir: {s.last}</Text>
              <TouchableOpacity
                onPress={() => router.push({ pathname: "/(tabs)/revision", params: { studentId: s.id } })}
                className="px-3.5 py-2 bg-blue-600 rounded-lg active:bg-blue-700"
              >
                <Text className="text-xs text-white" style={{ fontFamily: "Inter_600SemiBold" }}>Lihat Detail</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      {/* Perlu Direview */}
      {data.pendingSubmissions?.length > 0 && (
        <View className="bg-white rounded-2xl p-5 mb-5 border border-gray-100 shadow-sm" style={{ elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 }}>
          <View className="flex-row items-center gap-2 mb-4">
            <Clock size={20} color="#CA8A04" />
            <Text className="text-lg text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Perlu Direview</Text>
          </View>
          {data.pendingSubmissions.map((p: any) => (
            <View key={p.id} className="border border-gray-200 rounded-2xl p-5 mb-4 bg-white">
              <View className="flex-row items-start justify-between mb-2">
                <Text className="text-sm text-gray-900 flex-1 mr-2" style={{ fontFamily: "Inter_600SemiBold" }}>{p.title}</Text>
                <View className={`px-2.5 py-1 rounded-full border ${
                  p.priority === 'high' ? 'bg-red-50 border-red-200' : 
                  (p.priority === 'medium' ? 'bg-yellow-50 border-yellow-200' : 'bg-blue-50 border-blue-200')
                }`}>
                  <Text className={`text-xs capitalize ${
                    p.priority === 'high' ? 'text-red-700' : 
                    (p.priority === 'medium' ? 'text-yellow-700' : 'text-blue-700')
                  }`} style={{ fontFamily: "Inter_600SemiBold" }}>{p.priority}</Text>
                </View>
              </View>
              <Text className="text-sm text-gray-700 mb-1" style={{ fontFamily: "Inter_500Medium" }}>{p.student}</Text>
              <Text className="text-xs text-gray-400 mb-4" style={{ fontFamily: "Inter_400Regular" }}>{p.time}</Text>
              <TouchableOpacity
                onPress={() => {
                  const sId = p.student_id || data.students?.find((st: any) => st.name === p.student)?.id;
                  if (sId) {
                    router.push({ pathname: "/(tabs)/revision", params: { studentId: sId } });
                  }
                }}
                className="w-full bg-blue-600 py-3 rounded-xl items-center active:bg-blue-700"
              >
                <Text className="text-sm text-white" style={{ fontFamily: "Inter_600SemiBold" }}>Review Sekarang</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      
    </>
  );
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('screen');
const styles = StyleSheet.create({
  modalContainer: { width: SCREEN_W, height: SCREEN_H, backgroundColor: '#ffffff' },
});

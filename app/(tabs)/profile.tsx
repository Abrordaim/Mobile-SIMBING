import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, RefreshControl, Image } from "react-native";
import { User, Mail, Phone, Building2, BookOpen, Calendar, Pencil, Save, LogOut } from "lucide-react-native";
import Card from "../../components/ui/Card";
import AppButton from "../../components/ui/AppButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { profileService } from "../../services/profile";
import { getApiErrorMessage, BASE_URL } from "../../services/api";
import { useRouter } from "expo-router";

const formatAvatarUrl = (url: string) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  const origin = BASE_URL.replace("/api", "");
  return `${origin}${url}`;
};

export default function ProfileScreen() {
  const { logout, refreshUser } = useAuth();
  const router = useRouter();

  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [nim, setNim] = useState("");
  const [department, setDepartment] = useState("");
  const [faculty, setFaculty] = useState("");
  const [semester, setSemester] = useState("1");
  const [specialization, setSpecialization] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      const res = await profileService.get();
      const data = res.data.data;
      setProfileData(data);
      setName(data.name || "");
      setPhone(data.phone || "");
      if (data.student) {
        setNim(data.student.nim || "");
        setDepartment(data.student.department || "");
        setFaculty(data.student.faculty || "");
        setSemester(String(data.student.semester || "1"));
      } else if (data.lecturer) {
        setNim(data.lecturer.nidn || "");
        setDepartment(data.lecturer.department || "");
        setFaculty(data.lecturer.faculty || "");
        setSpecialization(data.lecturer.specialization || "");
      }
    } catch { } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const isStudent = profileData?.role === "student";

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: any = {
        name: name.trim(),
        phone: phone.trim() || null,
        department: department.trim() || null,
        faculty: faculty.trim() || null,
      };

      if (isStudent) {
        payload.nim = nim.trim() || null;
        payload.semester = parseInt(semester) || 1;
      } else {
        payload.nidn = nim.trim() || null;
        payload.specialization = specialization.trim() || null;
      }

      await profileService.update(payload);
      await refreshUser();
      setIsEditing(false);
      Alert.alert("Berhasil", "Profil berhasil diperbarui");
      fetchProfile();
    } catch (err: any) {
      Alert.alert("Gagal", getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Keluar", "Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Keluar",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center" edges={['top']}>
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  const initials = (profileData?.name || "?")
    .split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase();

  const fields: {
    label: string;
    icon: any;
    value: string;
    setter: ((val: string) => void) | null;
    keyboard?: "phone-pad" | "numeric" | "default";
  }[] = [
    { label: "Nama Lengkap", icon: User, value: name, setter: setName },
    { label: isStudent ? "NIM" : "NIDN", icon: User, value: nim, setter: setNim },
    { label: "Email", icon: Mail, value: profileData?.email || "", setter: null },
    { label: "Nomor Telepon", icon: Phone, value: phone, setter: setPhone, keyboard: "phone-pad" },
    { label: "Program Studi", icon: Building2, value: department, setter: setDepartment },
    { label: "Fakultas", icon: Building2, value: faculty, setter: setFaculty },
  ];

  if (isStudent) {
    fields.push({ label: "Semester", icon: Calendar, value: semester, setter: setSemester, keyboard: "numeric" });
  } else {
    fields.push({ label: "Bidang Keahlian", icon: BookOpen, value: specialization, setter: setSpecialization });
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'left', 'right']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchProfile(); }} colors={["#2563EB"]} />}>
        <View className="px-5 pt-2 pb-6">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-1 mr-2">
              <Text className="text-2xl text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Profil</Text>
              <Text className="text-gray-600 mt-1" style={{ fontFamily: "Inter_400Regular" }}>Informasi personal dan akademik</Text>
            </View>
            <TouchableOpacity onPress={() => isEditing ? handleSave() : setIsEditing(true)}
              className="flex-row items-center gap-1.5 px-4 py-2.5 bg-blue-600 rounded-xl active:bg-blue-700"
              disabled={saving}>
              {isEditing ? <Save size={16} color="#FFF" /> : <Pencil size={16} color="#FFF" />}
              <Text className="text-sm text-white" style={{ fontFamily: "Inter_600SemiBold" }}>
                {saving ? "Menyimpan..." : isEditing ? "Simpan" : "Edit"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Avatar & Main Info */}
          <View className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm items-center">
            <View className="relative mb-5">
              {profileData?.avatar_url ? (
                <Image
                  source={{ uri: formatAvatarUrl(profileData.avatar_url) || "" }}
                  className="w-32 h-32 rounded-full border-4 border-blue-100"
                  style={{ shadowColor: "#3B82F6", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 }}
                />
              ) : (
                <View className="w-32 h-32 rounded-full items-center justify-center border-4 border-blue-100 bg-blue-500"
                  style={{ shadowColor: "#3B82F6", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}>
                  <Text className="text-4xl text-white" style={{ fontFamily: "Inter_700Bold" }}>{initials}</Text>
                </View>
              )}
            </View>
            <Text className="text-2xl text-gray-900 mb-1.5 text-center" style={{ fontFamily: "Inter_700Bold" }}>{profileData?.name}</Text>
            <Text className="text-gray-500 mb-5" style={{ fontFamily: "Inter_400Regular" }}>
              {isStudent ? `NIM: ${profileData?.student?.nim || "-"}` : `NIDN: ${profileData?.lecturer?.nidn || "-"}`}
            </Text>
            <View className="w-full border-t border-gray-100 pt-5">
              <View className="flex-row items-center justify-center gap-2 mb-3">
                <Building2 size={16} color="#4B5563" />
                <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{department || "-"}</Text>
              </View>
              <View className="flex-row items-center justify-center gap-2">
                <BookOpen size={16} color="#4B5563" />
                <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{faculty || "-"}</Text>
              </View>
            </View>
          </View>

          {/* Stats */}
          {profileData?.stats && (
            <Card className="mb-6">
              <Text className="text-base text-gray-900 mb-4" style={{ fontFamily: "Inter_700Bold" }}>Statistik</Text>
              {profileData.stats.map((s: any, i: number) => (
                <View key={i} className={`flex-row items-center justify-between py-3 ${i > 0 ? "border-t border-gray-100" : ""}`}>
                  <Text className="text-sm text-gray-600" style={{ fontFamily: "Inter_400Regular" }}>{s.label}</Text>
                  <Text className="text-sm text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>{s.value}</Text>
                </View>
              ))}
            </Card>
          )}

          {/* Personal Info */}
          <View className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm">
            <Text className="text-xl text-gray-900 mb-6" style={{ fontFamily: "Inter_700Bold" }}>Informasi Personal</Text>
            {fields.map((field, i) => (
              <View key={i} className="mb-5">
                <View className="flex-row items-center gap-2 mb-2.5">
                  <field.icon size={16} color="#4B5563" />
                  <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_600SemiBold" }}>{field.label}</Text>
                </View>
                <TextInput
                  value={field.value}
                  onChangeText={field.setter || undefined}
                  editable={isEditing && !!field.setter}
                  keyboardType={field.keyboard || "default"}
                  className={`px-4 py-3.5 border border-gray-300 rounded-xl text-base text-gray-900 ${isEditing && field.setter ? "bg-white focus:border-blue-500" : "bg-gray-50"}`}
                  style={{ fontFamily: "Inter_400Regular" }}
                />
              </View>
            ))}
          </View>

          {/* Thesis Info */}
          {profileData?.thesis && (
            <View className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm">
              <Text className="text-xl text-gray-900 mb-6" style={{ fontFamily: "Inter_700Bold" }}>Informasi Skripsi</Text>
              <View className="mb-5">
                <Text className="text-sm text-gray-700 mb-2.5" style={{ fontFamily: "Inter_600SemiBold" }}>Judul Skripsi</Text>
                <TextInput value={profileData.thesis.title} editable={false}
                  className="px-4 py-3.5 border border-gray-300 rounded-xl text-base text-gray-900 bg-gray-50"
                  style={{ fontFamily: "Inter_400Regular" }} multiline />
              </View>
              {profileData.thesis.supervisors?.length > 0 && (
                <View className="mb-5">
                  <View className="flex-row items-center gap-2 mb-2.5">
                    <User size={16} color="#4B5563" />
                    <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_600SemiBold" }}>Dosen Pembimbing</Text>
                  </View>
                  <View className="flex-row flex-wrap gap-2">
                    {profileData.thesis.supervisors.map((s: string, i: number) => (
                      <View key={i} className="flex-row items-center gap-2 px-3.5 py-2.5 bg-blue-50 border border-blue-100 rounded-lg">
                        <User size={16} color="#2563EB" />
                        <Text className="text-sm text-blue-900" style={{ fontFamily: "Inter_600SemiBold" }}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
              <View>
                <View className="flex-row items-center gap-2 mb-2.5">
                  <Calendar size={16} color="#4B5563" />
                  <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_600SemiBold" }}>Mulai Bimbingan</Text>
                </View>
                <TextInput value={profileData.thesis.start_date} editable={false}
                  className="px-4 py-3.5 border border-gray-300 rounded-xl text-base text-gray-900 bg-gray-50"
                  style={{ fontFamily: "Inter_400Regular" }} />
              </View>
            </View>
          )}

          {/* Cancel/Save when editing */}
          {isEditing && (
            <View className="flex-row gap-3 mb-4">
              <AppButton title="Batal" variant="outline" onPress={() => { setIsEditing(false); fetchProfile(); }} className="flex-1" />
              <AppButton title="Simpan" onPress={handleSave} loading={saving} className="flex-1" icon={<Save size={16} color="#FFF" />} />
            </View>
          )}

          {/* Logout */}
          <TouchableOpacity className="flex-row items-center justify-center gap-2 py-4 border border-red-200 rounded-xl bg-red-50 active:bg-red-100"
            onPress={handleLogout}>
            <LogOut size={18} color="#DC2626" />
            <Text className="text-sm text-red-600" style={{ fontFamily: "Inter_600SemiBold" }}>Keluar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

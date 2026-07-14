import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  GraduationCap,
  Briefcase,
  BookOpen,
  Building,
  User,
  ArrowRight,
  ArrowLeft,
  FileText,
  Star,
  CheckCircle,
} from "lucide-react-native";
import InputField from "../../components/ui/InputField";
import AppButton from "../../components/ui/AppButton";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/auth";
import { getApiErrorMessage } from "../../services/api";

export default function OnboardingScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState<"student" | "lecturer">("student");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Student profile state
  const [nim, setNim] = useState("");
  const [semester, setSemester] = useState("");
  const [studentDept, setStudentDept] = useState("");
  const [studentFaculty, setStudentFaculty] = useState("");

  // Lecturer profile state
  const [nidn, setNidn] = useState("");
  const [lecturerDept, setLecturerDept] = useState("");
  const [lecturerFaculty, setLecturerFaculty] = useState("");
  const [specialization, setSpecialization] = useState("");

  const handleNextStep = () => {
    setStep(2);
  };

  const handlePrevStep = () => {
    setStep(1);
  };

  const handleComplete = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      let payload: any = { role };

      if (role === "student") {
        if (!nim.trim() || !semester.trim() || !studentDept.trim() || !studentFaculty.trim()) {
          setErrorMessage("Semua data mahasiswa wajib diisi.");
          setLoading(false);
          return;
        }

        const semInt = parseInt(semester, 10);
        if (isNaN(semInt) || semInt < 1 || semInt > 14) {
          setErrorMessage("Semester harus angka antara 1 sampai 14.");
          setLoading(false);
          return;
        }

        payload = {
          ...payload,
          nim: nim.trim(),
          semester: semInt,
          department: studentDept.trim(),
          faculty: studentFaculty.trim(),
        };
      } else {
        if (!nidn.trim() || !lecturerDept.trim() || !lecturerFaculty.trim()) {
          setErrorMessage("NIDN, Jurusan, dan Fakultas wajib diisi.");
          setLoading(false);
          return;
        }

        payload = {
          ...payload,
          nidn: nidn.trim(),
          department: lecturerDept.trim(),
          faculty: lecturerFaculty.trim(),
          specialization: specialization.trim() || undefined,
        };
      }

      const response = await authService.onboarding(payload);
      const freshUser = response.data.data.user;

      // Update auth context state
      updateUser(freshUser);

      // Go to dashboard
      router.replace("/(tabs)/dashboard");
    } catch (error: any) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#EFF6FF", "#F3F4F6"]} className="flex-1">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Title & Step Indicator */}
          <View className="items-center mb-8">
            <View
              className="w-16 h-16 bg-blue-600 rounded-2xl items-center justify-center mb-4"
              style={{ shadowColor: "#2563EB", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}
            >
              <User size={36} color="#FFFFFF" />
            </View>
            <Text className="text-2xl text-center text-gray-900 mb-2" style={{ fontFamily: "Inter_700Bold" }}>
              Lengkapi Profil Anda
            </Text>
            <Text className="text-gray-600 text-center" style={{ fontFamily: "Inter_400Regular" }}>
              Langkah {step} dari 2
            </Text>
            
            {/* Dots */}
            <View className="flex-row gap-2 mt-4">
              <View className={`w-8 h-2 rounded-full ${step === 1 ? "bg-blue-600" : "bg-blue-200"}`} />
              <View className={`w-8 h-2 rounded-full ${step === 2 ? "bg-blue-600" : "bg-blue-200"}`} />
            </View>
          </View>

          {/* Form Card */}
          <View
            className="bg-white rounded-2xl p-6 mb-6"
            style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 8 }}
          >
            {/* Error Message */}
            {errorMessage ? (
              <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                <Text className="text-sm text-red-700 text-center" style={{ fontFamily: "Inter_400Regular" }}>
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            {step === 1 ? (
              // STEP 1: SELECT ROLE
              <View>
                <Text className="text-lg text-gray-900 mb-4 text-center" style={{ fontFamily: "Inter_600SemiBold" }}>
                  Pilih Peran Anda
                </Text>

                <View className="gap-4 mb-6">
                  {/* Student Card */}
                  <TouchableOpacity
                    onPress={() => setRole("student")}
                    className={`p-5 rounded-2xl border-2 flex-row items-center justify-between ${
                      role === "student" ? "border-blue-600 bg-blue-50/50" : "border-gray-200 bg-white"
                    }`}
                    style={{ elevation: role === "student" ? 2 : 0 }}
                  >
                    <View className="flex-row items-center gap-4 flex-1">
                      <View className={`w-12 h-12 rounded-xl items-center justify-center ${role === "student" ? "bg-blue-600" : "bg-gray-100"}`}>
                        <GraduationCap size={24} color={role === "student" ? "#FFFFFF" : "#4B5563"} />
                      </View>
                      <View className="flex-1">
                        <Text className={`text-base ${role === "student" ? "text-gray-900" : "text-gray-700"}`} style={{ fontFamily: "Inter_600SemiBold" }}>
                          Mahasiswa
                        </Text>
                        <Text className="text-xs text-gray-500 mt-0.5" style={{ fontFamily: "Inter_400Regular" }}>
                          Mengajukan revisi bab dan melihat perkembangan skripsi.
                        </Text>
                      </View>
                    </View>
                    {role === "student" && <CheckCircle size={20} color="#2563EB" />}
                  </TouchableOpacity>

                  {/* Lecturer Card */}
                  <TouchableOpacity
                    onPress={() => setRole("lecturer")}
                    className={`p-5 rounded-2xl border-2 flex-row items-center justify-between ${
                      role === "lecturer" ? "border-blue-600 bg-blue-50/50" : "border-gray-200 bg-white"
                    }`}
                    style={{ elevation: role === "lecturer" ? 2 : 0 }}
                  >
                    <View className="flex-row items-center gap-4 flex-1">
                      <View className={`w-12 h-12 rounded-xl items-center justify-center ${role === "lecturer" ? "bg-blue-600" : "bg-gray-100"}`}>
                        <Briefcase size={24} color={role === "lecturer" ? "#FFFFFF" : "#4B5563"} />
                      </View>
                      <View className="flex-1">
                        <Text className={`text-base ${role === "lecturer" ? "text-gray-900" : "text-gray-700"}`} style={{ fontFamily: "Inter_600SemiBold" }}>
                          Dosen Pembimbing
                        </Text>
                        <Text className="text-xs text-gray-500 mt-0.5" style={{ fontFamily: "Inter_400Regular" }}>
                          Meninjau skripsi mahasiswa, memberikan catatan dan nilai.
                        </Text>
                      </View>
                    </View>
                    {role === "lecturer" && <CheckCircle size={20} color="#2563EB" />}
                  </TouchableOpacity>
                </View>

                <AppButton
                  title="Lanjut"
                  onPress={handleNextStep}
                  icon={<ArrowRight size={16} color="#FFFFFF" />}
                />
              </View>
            ) : (
              // STEP 2: PROFILE DETAILS
              <View>
                <Text className="text-lg text-gray-900 mb-4 text-center" style={{ fontFamily: "Inter_600SemiBold" }}>
                  Detail Profil {role === "student" ? "Mahasiswa" : "Dosen"}
                </Text>

                {role === "student" ? (
                  <View>
                    <InputField
                      label="NIM (Nomor Induk Mahasiswa)"
                      icon={FileText}
                      placeholder="Masukkan NIM Anda"
                      value={nim}
                      onChangeText={(text: string) => { setNim(text); setErrorMessage(""); }}
                      keyboardType="numeric"
                    />

                    <InputField
                      label="Semester Saat Ini"
                      icon={GraduationCap}
                      placeholder="Contoh: 8"
                      value={semester}
                      onChangeText={(text: string) => { setSemester(text); setErrorMessage(""); }}
                      keyboardType="numeric"
                    />

                    <InputField
                      label="Jurusan / Program Studi"
                      icon={BookOpen}
                      placeholder="Contoh: Teknik Informatika"
                      value={studentDept}
                      onChangeText={(text: string) => { setStudentDept(text); setErrorMessage(""); }}
                    />

                    <InputField
                      label="Fakultas"
                      icon={Building}
                      placeholder="Contoh: Ilmu Komputer"
                      value={studentFaculty}
                      onChangeText={(text: string) => { setStudentFaculty(text); setErrorMessage(""); }}
                    />
                  </View>
                ) : (
                  <View>
                    <InputField
                      label="NIDN (Nomor Induk Dosen Nasional)"
                      icon={FileText}
                      placeholder="Masukkan NIDN Anda"
                      value={nidn}
                      onChangeText={(text: string) => { setNidn(text); setErrorMessage(""); }}
                      keyboardType="numeric"
                    />

                    <InputField
                      label="Jurusan / Departemen"
                      icon={BookOpen}
                      placeholder="Contoh: Sistem Informasi"
                      value={lecturerDept}
                      onChangeText={(text: string) => { setLecturerDept(text); setErrorMessage(""); }}
                    />

                    <InputField
                      label="Fakultas"
                      icon={Building}
                      placeholder="Contoh: Ilmu Komputer"
                      value={lecturerFaculty}
                      onChangeText={(text: string) => { setLecturerFaculty(text); setErrorMessage(""); }}
                    />

                    <InputField
                      label="Spesialisasi Bidang"
                      icon={Star}
                      placeholder="Contoh: Artificial Intelligence, Data Science"
                      value={specialization}
                      onChangeText={(text: string) => { setSpecialization(text); setErrorMessage(""); }}
                    />
                  </View>
                )}

                <View className="flex-row gap-3 mt-4">
                  <TouchableOpacity
                    onPress={handlePrevStep}
                    className="flex-row items-center justify-center border-2 border-gray-200 rounded-xl px-4 active:bg-gray-50 flex-1"
                  >
                    <ArrowLeft size={16} color="#4B5563" className="mr-2" />
                    <Text className="text-gray-700 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>
                      Kembali
                    </Text>
                  </TouchableOpacity>

                  <View className="flex-[2]">
                    <AppButton
                      title="Selesaikan"
                      onPress={handleComplete}
                      loading={loading}
                    />
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* Footer */}
          <Text
            className="text-center text-sm text-gray-500"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            © 2026 Universitas XYZ. All rights reserved.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

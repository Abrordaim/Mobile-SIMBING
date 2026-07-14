import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { UserPlus, Mail, Lock, User } from "lucide-react-native";
import InputField from "../../components/ui/InputField";
import AppButton from "../../components/ui/AppButton";
import { useAuth } from "../../contexts/AuthContext";
import { getApiErrorMessage } from "../../services/api";

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setErrorMessage("Semua field wajib diisi.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi password tidak cocok.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Password minimal 6 karakter.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const { needs_onboarding } = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: confirmPassword,
      });

      if (needs_onboarding) {
        router.replace("/(auth)/onboarding");
      } else {
        router.replace("/(tabs)/dashboard");
      }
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
          {/* Logo & Title */}
          <View className="items-center mb-8">
            <View
              className="w-16 h-16 bg-blue-600 rounded-2xl items-center justify-center mb-4"
              style={{ shadowColor: "#2563EB", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}
            >
              <UserPlus size={36} color="#FFFFFF" />
            </View>
            <Text className="text-2xl text-center text-gray-900 mb-2" style={{ fontFamily: "Inter_700Bold" }}>
              Daftar Akun Baru
            </Text>
            <Text className="text-gray-600 text-center" style={{ fontFamily: "Inter_400Regular" }}>
              Buat akun untuk memulai bimbingan skripsi
            </Text>
          </View>

          {/* Register Card */}
          <View
            className="bg-white rounded-2xl p-6"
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


            <InputField
              label="Nama Lengkap"
              icon={User}
              placeholder="Masukkan nama lengkap"
              value={name}
              onChangeText={(text: string) => { setName(text); setErrorMessage(""); }}
            />

            <InputField
              label="Email"
              icon={Mail}
              placeholder="nama@university.ac.id"
              value={email}
              onChangeText={(text: string) => { setEmail(text); setErrorMessage(""); }}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <InputField
              label="Password"
              icon={Lock}
              placeholder="Masukkan password"
              value={password}
              onChangeText={(text: string) => { setPassword(text); setErrorMessage(""); }}
              secureTextEntry
            />

            <InputField
              label="Konfirmasi Password"
              icon={Lock}
              placeholder="Konfirmasi password"
              value={confirmPassword}
              onChangeText={(text: string) => { setConfirmPassword(text); setErrorMessage(""); }}
              secureTextEntry
            />

            {/* Register Button */}
            <AppButton
              title="Daftar"
              onPress={handleRegister}
              loading={loading}
              className="mt-2"
            />

            {/* Divider */}
            <View className="flex-row items-center my-6">
              <View className="flex-1 h-px bg-gray-200" />
              <Text className="mx-4 text-sm text-gray-500" style={{ fontFamily: "Inter_400Regular" }}>
                atau daftar dengan
              </Text>
              <View className="flex-1 h-px bg-gray-200" />
            </View>

            {/* Google Register */}
            <TouchableOpacity
              className="flex-row items-center justify-center py-3.5 border-2 border-gray-200 rounded-xl active:bg-gray-50"
            >
              <Image source={require("../../assets/images/google-logo.png")} style={{ width: 24, height: 24, marginRight: 12 }} />
              <Text className="text-sm text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>
                Daftar dengan Google
              </Text>
            </TouchableOpacity>

            {/* Login Link */}
            <View className="flex-row justify-center mt-6">
              <Text className="text-sm text-gray-600" style={{ fontFamily: "Inter_400Regular" }}>
                Sudah punya akun?{" "}
              </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-sm text-blue-600" style={{ fontFamily: "Inter_600SemiBold" }}>
                  Masuk sekarang
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <Text
            className="text-center text-sm text-gray-500 mt-6"
            style={{ fontFamily: "Inter_400Regular" }}
          >
            © 2026 Universitas Lorem ipsum dolor, All rights reserved.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

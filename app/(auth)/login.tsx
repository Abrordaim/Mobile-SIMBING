import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { GraduationCap, Lock, Mail } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AppButton from "../../components/ui/AppButton";
import InputField from "../../components/ui/InputField";
import { useAuth } from "../../contexts/AuthContext";
import { getApiErrorMessage } from "../../services/api";

// Web Client ID — digunakan untuk mendapatkan idToken yang bisa diverifikasi backend
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export default function LoginScreen() {
  const router = useRouter();
  const { login, googleLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: WEB_CLIENT_ID,
      offlineAccess: false,
    });
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const { user: loggedInUser } = await login({
        email: email.trim(),
        password,
      });

      const needsOnboarding =
        loggedInUser &&
        ((loggedInUser.role === "student" && !loggedInUser.student) ||
          (loggedInUser.role === "lecturer" && !loggedInUser.lecturer));

      if (needsOnboarding) {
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

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setErrorMessage("");

    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();

      // response.data berisi idToken
      const idToken = response.data?.idToken;

      if (!idToken) {
        setErrorMessage("Gagal mendapatkan token dari Google.");
        return;
      }

      const { needs_onboarding } = await googleLogin({
        id_token: idToken,
      });

      if (needs_onboarding) {
        router.replace("/(auth)/onboarding");
      } else {
        router.replace("/(tabs)/dashboard");
      }
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled — do nothing
      } else if (error.code === statusCodes.IN_PROGRESS) {
        setErrorMessage("Proses login sedang berjalan.");
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        setErrorMessage(
          "Google Play Services tidak tersedia di perangkat ini.",
        );
      } else {
        setErrorMessage(getApiErrorMessage(error));
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#EFF6FF", "#F3F4F6"]} className="flex-1">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            padding: 24,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo & Title */}
          <View className="items-center mb-8">
            <View
              className="w-16 h-16 bg-blue-600 rounded-2xl items-center justify-center mb-4"
              style={{
                shadowColor: "#2563EB",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}
            >
              <GraduationCap size={36} color="#FFFFFF" />
            </View>
            <Text
              className="text-2xl text-center text-gray-900 mb-2"
              style={{ fontFamily: "Inter_700Bold" }}
            >
              Sistem Manajemen{"\n"}Bimbingan Skripsi
            </Text>
            <Text
              className="text-gray-600 text-center"
              style={{ fontFamily: "Inter_400Regular" }}
            >
              Masuk ke akun Anda untuk melanjutkan
            </Text>
          </View>

          {/* Login Card */}
          <View
            className="bg-white rounded-2xl p-6"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            {/* Error Message */}
            {errorMessage ? (
              <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                <Text
                  className="text-sm text-red-700 text-center"
                  style={{ fontFamily: "Inter_400Regular" }}
                >
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            <InputField
              label="Email"
              icon={Mail}
              placeholder="nama@university.ac.id"
              value={email}
              onChangeText={(text: string) => {
                setEmail(text);
                setErrorMessage("");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <InputField
              label="Password"
              icon={Lock}
              placeholder="Masukkan password"
              value={password}
              onChangeText={(text: string) => {
                setPassword(text);
                setErrorMessage("");
              }}
              secureTextEntry
            />

            {/* Remember + Forgot */}
            <View className="flex-row items-center justify-between mb-6">
              <TouchableOpacity
                onPress={() => setRememberMe(!rememberMe)}
                className="flex-row items-center"
              >
                <View
                  className={`w-4.5 h-4.5 rounded border-2 mr-2 items-center justify-center ${
                    rememberMe
                      ? "bg-blue-600 border-blue-600"
                      : "border-gray-300"
                  }`}
                  style={{ width: 18, height: 18 }}
                >
                  {rememberMe && <Text className="text-white text-xs">✓</Text>}
                </View>
                <Text
                  className="text-sm text-gray-600"
                  style={{ fontFamily: "Inter_400Regular" }}
                >
                  Ingat saya
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <AppButton title="Masuk" onPress={handleLogin} loading={loading} />

            {/* Divider */}
            <View className="flex-row items-center my-6">
              <View className="flex-1 h-px bg-gray-200" />
              <Text
                className="mx-4 text-sm text-gray-500"
                style={{ fontFamily: "Inter_400Regular" }}
              >
                atau masuk dengan
              </Text>
              <View className="flex-1 h-px bg-gray-200" />
            </View>

            {/* Google Login */}
            <TouchableOpacity
              className="flex-row items-center justify-center py-3.5 border-2 border-gray-200 rounded-xl active:bg-gray-50"
              onPress={handleGoogleLogin}
              disabled={googleLoading}
              style={{ opacity: googleLoading ? 0.6 : 1 }}
            >
              <Image
                source={require("../../assets/images/google-logo.png")}
                style={{ width: 24, height: 24, marginRight: 12 }}
              />
              <Text
                className="text-sm text-gray-700"
                style={{ fontFamily: "Inter_500Medium" }}
              >
                {googleLoading ? "Memproses..." : "Masuk dengan Google"}
              </Text>
            </TouchableOpacity>

            {/* Register Link */}
            <View className="flex-row justify-center mt-6">
              <Text
                className="text-sm text-gray-600"
                style={{ fontFamily: "Inter_400Regular" }}
              >
                Belum punya akun?{" "}
              </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
                <Text
                  className="text-sm text-blue-600"
                  style={{ fontFamily: "Inter_600SemiBold" }}
                >
                  Daftar sekarang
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

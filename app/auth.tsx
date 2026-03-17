import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Animated,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/AuthContext";
import { COLORS } from "@/constants/Colors";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AuthScreen() {
  const { user, signInWithEmail, signUpWithEmail, signInWithApple, signInWithGoogle } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (user) {
      console.log("[Auth] User authenticated, navigating to home");
      router.replace("/(tabs)/(home)");
    }
  }, [user]);

  const handleEmailAuth = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      setError("Please enter your name");
      return;
    }
    setError("");
    setLoading(true);
    console.log(`[Auth] Attempting ${mode} with email: ${email}`);
    try {
      if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password, name.trim());
      }
      console.log(`[Auth] ${mode} successful`);
    } catch (e: any) {
      console.error(`[Auth] ${mode} failed:`, e.message);
      setError(e.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleApple = async () => {
    console.log("[Auth] Attempting Apple sign in");
    setError("");
    setLoading(true);
    try {
      await signInWithApple();
      console.log("[Auth] Apple sign in successful");
    } catch (e: any) {
      if (!e.message?.includes("cancel")) {
        console.error("[Auth] Apple sign in failed:", e.message);
        setError(e.message || "Apple sign in failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    console.log("[Auth] Attempting Google sign in");
    setError("");
    setLoading(true);
    try {
      await signInWithGoogle();
      console.log("[Auth] Google sign in successful");
    } catch (e: any) {
      console.error("[Auth] Google sign in failed:", e.message);
      setError(e.message || "Google sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    console.log(`[Auth] Switching to ${mode === "signin" ? "signup" : "signin"} mode`);
    setMode(mode === "signin" ? "signup" : "signin");
    setError("");
  };

  return (
    <LinearGradient
      colors={["#FDF0EC", "#FCE8EC", "#FDF8F5"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: insets.top + 40,
            paddingBottom: insets.bottom + 32,
            paddingHorizontal: 24,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              alignItems: "center",
              marginBottom: 40,
            }}
          >
            {/* Logo */}
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: COLORS.surface,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
                boxShadow: "0 4px 20px rgba(232,116,138,0.2)",
              }}
            >
              <Text style={{ fontSize: 40 }}>🌸</Text>
            </View>
            <Text
              style={{
                fontSize: 30,
                fontFamily: "Nunito_800ExtraBold",
                color: COLORS.text,
                textAlign: "center",
                letterSpacing: -0.5,
                marginBottom: 8,
              }}
            >
              Your Skincare Journey
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Nunito_400Regular",
                color: COLORS.textSecondary,
                textAlign: "center",
              }}
            >
              {mode === "signin" ? "Welcome back, gorgeous ✨" : "Let's build your glow routine ✨"}
            </Text>
          </Animated.View>

          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* Social Buttons */}
            <AnimatedPressable
              onPress={handleApple}
              disabled={loading}
              style={{
                backgroundColor: "#000",
                borderRadius: 14,
                height: 52,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 10,
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 18, color: "#fff" }}>🍎</Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Nunito_600SemiBold",
                  color: "#fff",
                }}
              >
                Continue with Apple
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={handleGoogle}
              disabled={loading}
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 14,
                height: 52,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 10,
                marginBottom: 24,
                borderWidth: 1.5,
                borderColor: COLORS.border,
                boxShadow: "0 2px 8px rgba(232,116,138,0.06)",
              }}
            >
              <Text style={{ fontSize: 18 }}>🌐</Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Nunito_600SemiBold",
                  color: COLORS.text,
                }}
              >
                Continue with Google
              </Text>
            </AnimatedPressable>

            {/* Divider */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 24,
                gap: 12,
              }}
            >
              <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Nunito_500Medium",
                  color: COLORS.textTertiary,
                }}
              >
                or with email
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
            </View>

            {/* Email Form */}
            {mode === "signup" && (
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: "Nunito_600SemiBold",
                    color: COLORS.textSecondary,
                    marginBottom: 6,
                  }}
                >
                  Your name
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Sophie"
                  placeholderTextColor={COLORS.textTertiary}
                  autoCapitalize="words"
                  style={{
                    backgroundColor: COLORS.surface,
                    borderRadius: 12,
                    height: 50,
                    paddingHorizontal: 16,
                    fontSize: 16,
                    fontFamily: "Nunito_400Regular",
                    color: COLORS.text,
                    borderWidth: 1.5,
                    borderColor: COLORS.border,
                  }}
                />
              </View>
            )}

            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Nunito_600SemiBold",
                  color: COLORS.textSecondary,
                  marginBottom: 6,
                }}
              >
                Email address
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="e.g. you@email.com"
                placeholderTextColor={COLORS.textTertiary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 12,
                  height: 50,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  fontFamily: "Nunito_400Regular",
                  color: COLORS.text,
                  borderWidth: 1.5,
                  borderColor: COLORS.border,
                }}
              />
            </View>

            <View style={{ marginBottom: 24 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Nunito_600SemiBold",
                  color: COLORS.textSecondary,
                  marginBottom: 6,
                }}
              >
                Password
              </Text>
              <View style={{ position: "relative" }}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="At least 8 characters"
                  placeholderTextColor={COLORS.textTertiary}
                  secureTextEntry={!showPassword}
                  style={{
                    backgroundColor: COLORS.surface,
                    borderRadius: 12,
                    height: 50,
                    paddingHorizontal: 16,
                    paddingRight: 50,
                    fontSize: 16,
                    fontFamily: "Nunito_400Regular",
                    color: COLORS.text,
                    borderWidth: 1.5,
                    borderColor: COLORS.border,
                  }}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: 14,
                    top: 0,
                    bottom: 0,
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{showPassword ? "🙈" : "👁️"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {error ? (
              <View
                style={{
                  backgroundColor: "#FFF5F5",
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: "rgba(229,62,62,0.2)",
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Nunito_500Medium",
                    color: COLORS.danger,
                    textAlign: "center",
                  }}
                >
                  {error}
                </Text>
              </View>
            ) : null}

            <AnimatedPressable
              onPress={handleEmailAuth}
              disabled={loading}
              style={{
                backgroundColor: COLORS.primary,
                borderRadius: 14,
                height: 52,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
                boxShadow: "0 4px 16px rgba(232,116,138,0.35)",
              }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text
                  style={{
                    fontSize: 17,
                    fontFamily: "Nunito_700Bold",
                    color: "#fff",
                  }}
                >
                  {mode === "signin" ? "Sign in" : "Create account"}
                </Text>
              )}
            </AnimatedPressable>

            <AnimatedPressable onPress={toggleMode}>
              <Text
                style={{
                  fontSize: 15,
                  fontFamily: "Nunito_500Medium",
                  color: COLORS.textSecondary,
                  textAlign: "center",
                }}
              >
                {mode === "signin" ? "New here? " : "Already have an account? "}
                <Text
                  style={{
                    color: COLORS.primary,
                    fontFamily: "Nunito_700Bold",
                  }}
                >
                  {mode === "signin" ? "Create account" : "Sign in"}
                </Text>
              </Text>
            </AnimatedPressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

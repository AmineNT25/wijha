import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, type Href } from "expo-router";

import { AppText, usePalette } from "@/src/components/Ui";
import { WijhaLoader } from "@/src/components/WijhaLoader";
import { supabase } from "@/src/lib/supabase";
import { usePreferences } from "@/src/state/preferences";

export default function SignInScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleLabel = showPassword
    ? language === "ar"
      ? "إخفاء كلمة المرور"
      : language === "fr"
        ? "Masquer le mot de passe"
        : "Hide password"
    : language === "ar"
      ? "إظهار كلمة المرور"
      : language === "fr"
        ? "Afficher le mot de passe"
        : "Show password";

  const signIn = async () => {
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }
    setLoading(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) setError(authError.message);
    else router.replace("/home");
  };

  const forgotPassword = async () => {
    if (!supabase) return;
    if (!email.trim()) {
      setError(language === "ar" ? "أدخل البريد الإلكتروني" : language === "fr" ? "Saisis ton adresse e-mail." : "Enter your email address.");
      return;
    }
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim());
    setError(authError?.message ?? (language === "ar" ? "تحقق من بريدك الإلكتروني." : language === "fr" ? "Vérifie ton adresse e-mail." : "Check your email."));
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <WijhaLoader size={82} />
      <AppText language={language} style={styles.title}>
        {language === "ar" ? "تسجيل الدخول" : language === "fr" ? "Se connecter" : "Sign in"}
      </AppText>
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        onChangeText={setEmail}
        placeholder={language === "ar" ? "البريد الإلكتروني" : language === "fr" ? "Adresse e-mail" : "Email address"}
        placeholderTextColor={palette.muted}
        style={[styles.input, { color: palette.text, borderColor: palette.border }]}
        value={email}
      />
      <View style={styles.passwordRow}>
        <TextInput
          autoComplete="current-password"
          onChangeText={setPassword}
          placeholder={language === "ar" ? "كلمة المرور" : language === "fr" ? "Mot de passe" : "Password"}
          placeholderTextColor={palette.muted}
          secureTextEntry={!showPassword}
          style={[styles.input, styles.passwordInput, { color: palette.text, borderColor: palette.border }]}
          value={password}
        />
        <Pressable
          accessibilityLabel={toggleLabel}
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setShowPassword((current) => !current)}
          style={styles.eyeButton}
        >
          <Feather color={palette.muted} name={showPassword ? "eye-off" : "eye"} size={20} />
        </Pressable>
      </View>
      {error ? <AppText language={language} style={[styles.error, { color: palette.orange }]}>{error}</AppText> : null}
      <Pressable disabled={loading} onPress={() => void signIn()} style={[styles.primary, { backgroundColor: palette.accent }]}>
        <Text style={{ color: palette.accentText, fontWeight: "800" }}>
          {loading ? "…" : language === "ar" ? "دخول" : language === "fr" ? "Se connecter" : "Sign in"}
        </Text>
      </Pressable>
      <Pressable onPress={() => void forgotPassword()}>
        <AppText language={language} style={styles.link}>
          {language === "ar" ? "نسيت كلمة المرور؟" : language === "fr" ? "Mot de passe oublié ?" : "Forgot password?"}
        </AppText>
      </Pressable>
      <Pressable onPress={() => router.push("/sign-up" as Href)}>
        <AppText language={language} style={styles.link}>
          {language === "ar" ? "إنشاء حساب" : language === "fr" ? "Créer un compte" : "Create account"}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
  title: { textAlign: "center", fontSize: 26, fontWeight: "800", marginBottom: 8 },
  input: { height: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14 },
  passwordRow: { position: "relative", justifyContent: "center" },
  passwordInput: { paddingEnd: 52 },
  eyeButton: { position: "absolute", end: 8, height: 52, width: 40, alignItems: "center", justifyContent: "center" },
  primary: { height: 52, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  link: { textAlign: "center", fontWeight: "700", paddingVertical: 6 },
  error: { textAlign: "center" },
});

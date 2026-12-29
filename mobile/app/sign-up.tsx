import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, type Href } from "expo-router";

import { AppText, usePalette } from "@/src/components/Ui";
import { supabase } from "@/src/lib/supabase";
import { usePreferences } from "@/src/state/preferences";

export default function SignUpScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"child" | "parent">("child");
  const [age, setAge] = useState("");
  const [consent, setConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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

  const signUp = async () => {
    if (!supabase) return setMessage("Supabase is not configured.");
    if (password.length < 8) return setMessage(language === "fr" ? "Le mot de passe doit contenir au moins 8 caractères." : "Password must contain at least 8 characters.");
    const ageValue = Number(age);
    if (!ageValue || ageValue < 6 || ageValue > 99) {
      return setMessage(
        language === "ar"
          ? "أدخل عمراً صحيحاً (6–99)."
          : language === "fr"
            ? "Saisis un âge valide (6 à 99)."
            : "Enter a valid age (6–99).",
      );
    }
    if (role === "child" && ageValue > 0 && ageValue < 18 && !consent) {
      return setMessage(language === "fr" ? "Une autorisation parentale est requise." : "Parental consent is required.");
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, role, age: ageValue || null, preferred_language: language, parental_consent: consent },
      },
    });
    setLoading(false);
    if (error) return setMessage(error.message);
    if (data.session) router.replace("/home");
    else setMessage(language === "fr" ? "Vérifie ton adresse e-mail." : "Check your email to verify your account.");
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <AppText language={language} style={styles.title}>
        {language === "ar" ? "إنشاء حساب" : language === "fr" ? "Créer un compte" : "Create account"}
      </AppText>
      {[["name", name, setName], ["email", email, setEmail]].map(([key, value, setter]) => (
        <TextInput
          key={String(key)}
          autoCapitalize={key === "email" ? "none" : "words"}
          autoComplete={key === "email" ? "email" : "name"}
          keyboardType={key === "email" ? "email-address" : "default"}
          onChangeText={setter as (value: string) => void}
          placeholder={String(key)}
          placeholderTextColor={palette.muted}
          style={[styles.input, { color: palette.text, borderColor: palette.border }]}
          value={String(value)}
        />
      ))}
      <View style={styles.passwordRow}>
        <TextInput
          autoComplete="new-password"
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
      <View style={styles.roles}>
        {(["child", "parent"] as const).map((option) => (
          <Pressable key={option} onPress={() => setRole(option)} style={[styles.role, role === option && { backgroundColor: palette.accent }]}>
            <Text style={{ color: role === option ? palette.accentText : palette.text }}>{option}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput keyboardType="number-pad" onChangeText={setAge} placeholder="Age" placeholderTextColor={palette.muted} style={[styles.input, { color: palette.text, borderColor: palette.border }]} value={age} />
      <Pressable onPress={() => setConsent((value) => !value)} style={styles.consent}>
        <Text style={{ color: consent ? palette.accent : palette.muted }}>{consent ? "✓ " : "○ "}</Text>
        <AppText language={language} style={{ color: palette.text }}>Parental consent</AppText>
      </Pressable>
      {message ? <AppText language={language} style={{ color: palette.orange, textAlign: "center" }}>{message}</AppText> : null}
      <Pressable disabled={loading} onPress={() => void signUp()} style={[styles.primary, { backgroundColor: palette.accent }]}>
        <Text style={{ color: palette.accentText, fontWeight: "800" }}>{loading ? "…" : "Sign up"}</Text>
      </Pressable>
      <Pressable onPress={() => router.replace("/sign-in" as Href)}><AppText language={language} style={{ textAlign: "center" }}>Sign in</AppText></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 10 },
  title: { textAlign: "center", fontSize: 26, fontWeight: "800", marginBottom: 8 },
  input: { height: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14 },
  passwordRow: { position: "relative", justifyContent: "center" },
  passwordInput: { paddingEnd: 52 },
  eyeButton: { position: "absolute", end: 8, height: 52, width: 40, alignItems: "center", justifyContent: "center" },
  roles: { flexDirection: "row", gap: 8 },
  role: { flex: 1, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#d8deea" },
  consent: { flexDirection: "row", alignItems: "center" },
  primary: { height: 52, borderRadius: 999, alignItems: "center", justifyContent: "center" },
});

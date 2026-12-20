import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import { Feather } from "@expo/vector-icons";
import { StyleSheet, TextInput, View } from "react-native";
import { z } from "zod";

import { careerApi } from "@/src/api/client";
import { ActionButton, AppText, Card, Screen, usePalette } from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";

const assistantSchema = z.object({
  message: z.string().trim().min(1).max(1000),
});

type AssistantForm = z.infer<typeof assistantSchema>;
type ChatMessage = { role: "user" | "assistant"; text: string };

export default function AssistantScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<AssistantForm>({
    resolver: zodResolver(assistantSchema),
    defaultValues: { message: "" },
  });

  const onSubmit = handleSubmit(async ({ message }) => {
    setError("");
    setMessages((current) => [...current, { role: "user", text: message.trim() }]);
    reset();
    try {
      const response = await careerApi.sendAssistantMessage(
        message.trim(),
        language,
      );
      setMessages((current) => [
        ...current,
        { role: "assistant", text: response.reply },
      ]);
    } catch (reason) {
      const failure =
        reason instanceof Error ? reason.message : translate(language, "error");
      setError(
        failure === "WIJHA_API_NOT_CONFIGURED"
          ? translate(language, "assistantUnavailable")
          : failure,
      );
    }
  });

  return (
    <Screen language={language} contentContainerStyle={styles.screen}>
      <View style={styles.heading}>
        <AppText language={language} style={styles.title}>
          {translate(language, "assistantTitle")}
        </AppText>
        <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
          {translate(language, "assistantHint")}
        </AppText>
      </View>

      <Card style={styles.safetyCard}>
        <Feather color={palette.orange} name="shield" size={19} />
        <AppText language={language} style={styles.safetyText}>
          {translate(language, "suggestionsOnly")}
        </AppText>
      </Card>

      {messages.map((message, index) => (
        <Card
          key={`${message.role}-${index}`}
          style={[
            styles.message,
            message.role === "user" && { backgroundColor: palette.soft },
          ]}
        >
          <AppText language={language} style={styles.messageRole}>
            {message.role === "user"
              ? translate(language, "profile")
              : translate(language, "assistant")}
          </AppText>
          <AppText language={language}>{message.text}</AppText>
        </Card>
      ))}

      {error ? (
        <Card style={[styles.errorCard, { borderColor: palette.orange }]}>
          <AppText language={language} style={{ color: palette.orange }}>
            {error}
          </AppText>
        </Card>
      ) : null}

      <Card style={styles.composer}>
        <Controller
          control={control}
          name="message"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <>
              <TextInput
                accessibilityLabel={translate(language, "messagePlaceholder")}
                editable={!isSubmitting}
                multiline
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder={translate(language, "messagePlaceholder")}
                placeholderTextColor={palette.muted}
                style={[
                  styles.input,
                  {
                    color: palette.text,
                    borderColor: fieldState.error ? palette.orange : palette.border,
                    textAlign: language === "ar" ? "right" : "left",
                    writingDirection: language === "ar" ? "rtl" : "ltr",
                  },
                ]}
                value={value}
              />
              {fieldState.error ? (
                <AppText language={language} style={{ color: palette.orange }}>
                  {translate(language, "error")}
                </AppText>
              ) : null}
            </>
          )}
        />
        <ActionButton disabled={isSubmitting} onPress={() => void onSubmit()}>
          {isSubmitting ? "…" : translate(language, "send")}
        </ActionButton>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
  },
  heading: {
    gap: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  safetyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 13,
  },
  safetyText: {
    flex: 1,
    fontSize: 13,
  },
  message: {
    alignSelf: "stretch",
    gap: 5,
  },
  messageRole: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  composer: {
    marginTop: "auto",
  },
  input: {
    minHeight: 86,
    maxHeight: 160,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingTop: 12,
    textAlignVertical: "top",
    fontSize: 15,
    lineHeight: 22,
  },
  errorCard: {
    borderWidth: 1,
  },
});

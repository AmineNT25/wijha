"use client";

import React, { useState } from "react";
import { localized, spaceCopy } from "@/data/spacesCopy";
import { careerApi } from "@/services/careerApi";
import type { Language } from "@/types/career";

interface AssistantPageProps {
  language: Language;
}

interface ChatMessage {
  from: "assistant" | "user";
  text: string;
}

export function AssistantPage({ language }: AssistantPageProps) {
  const t = spaceCopy[language];
  const [message, setMessage] = useState("");
  const [thread, setThread] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const welcomeMessage = localized(
    language,
    "Bonjour Lina. Je peux t’aider à comprendre un métier, réfléchir à tes centres d’intérêt ou préparer une question sur tes études.",
    "Hello Lina. I can help you understand a career, explore your interests or think about your studies.",
    "مرحباً لينا. يمكنني مساعدتك على فهم مهنة، واستكشاف اهتماماتك، والتفكير في دراستك.",
  );

  const conversation: ChatMessage[] = [
    { from: "assistant", text: welcomeMessage },
    ...thread,
  ];

  const sendMessage = async () => {
    const content = message.trim();
    if (!content || isSending) return;
    setError("");
    setThread((current) => [...current, { from: "user", text: content }]);
    setMessage("");
    setIsSending(true);
    try {
      const response = await careerApi.sendAssistantMessage(content, language);
      setThread((current) => [
        ...current,
        { from: "assistant", text: response.reply },
      ]);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : localized(language, "Une erreur est survenue.", "Something went wrong.", "حدث خطأ."),
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="assistant-layout">
      <section className="assistant-intro">
        <p className="overline">
          {localized(
            language,
            "Conversation guidée",
            "Guided conversation",
            "محادثة موجهة",
          )}
        </p>
        <h1>{t.assistantTitle}</h1>
        <p>{t.assistantHint}</p>
        <div className="prompt-list">
          <button
            onClick={() =>
              setMessage(
                localized(
                  language,
                  "Quels métiers utilisent les mathématiques ?",
                  "Which careers use mathematics?",
                  "ما المهن التي تستخدم الرياضيات؟",
                ),
              )
            }
            type="button"
          >
            {localized(
              language,
              "Métiers et mathématiques",
              "Careers and mathematics",
              "المهن والرياضيات",
            )}
          </button>
          <button
            onClick={() =>
              setMessage(
                localized(
                  language,
                  "Comment découvrir si j’aime programmer ?",
                  "How can I discover whether I like programming?",
                  "كيف أكتشف إن كنت أحب البرمجة؟",
                ),
              )
            }
            type="button"
          >
            {localized(
              language,
              "Découvrir la programmation",
              "Discover programming",
              "اكتشاف البرمجة",
            )}
          </button>
          <button
            onClick={() =>
              setMessage(
                localized(
                  language,
                  "Quelles études pour devenir architecte ?",
                  "What should I study to become an architect?",
                  "ما الدراسة اللازمة لأصبح مهندسة معمارية؟",
                ),
              )
            }
            type="button"
          >
            {localized(
              language,
              "Études d’architecture",
              "Architecture studies",
              "دراسة الهندسة المعمارية",
            )}
          </button>
        </div>
      </section>

      <section className="chat-panel">
        <div className="chat-status">
          <span />
          {localized(language, "Guide disponible", "Guide available", "المرشد متاح")}
          <small>
            {localized(
              language,
              "Les réponses restent des conseils",
              "Answers are guidance only",
              "الإجابات إرشادية فقط",
            )}
          </small>
        </div>
        <div className="messages" aria-live="polite">
          {conversation.map((item, index) => (
            <p className={item.from} key={`${item.from}-${index}`}>
              {item.text}
            </p>
          ))}
          {error ? <p className="assistant message-error">{error}</p> : null}
        </div>
        <div className="message-form">
          <input
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void sendMessage();
            }}
            placeholder={t.message}
            value={message}
          />
          <button
            disabled={isSending}
            onClick={() => void sendMessage()}
            type="button"
          >
            {isSending ? "…" : t.send}
          </button>
        </div>
      </section>
    </div>
  );
}

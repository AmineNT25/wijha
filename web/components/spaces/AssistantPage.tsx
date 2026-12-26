"use client";

import React, { useState } from "react";
import { localized, spaceCopy } from "@/data/spacesCopy";
import { careerApi } from "@/services/careerApi";
import type { Language } from "@/types/career";

interface AssistantPageProps {
  language: Language;
  demoMode?: boolean;
  userFirstName: string;
  demoSummary?: {
    average: number;
    topInterest: string | null;
    topCareer: string | null;
  };
}

interface ChatMessage {
  from: "assistant" | "user";
  text: string;
}

export function AssistantPage({
  language,
  demoMode = false,
  userFirstName,
  demoSummary,
}: AssistantPageProps) {
  const t = spaceCopy[language];
  const [message, setMessage] = useState("");
  const [thread, setThread] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const welcomeMessage = localized(
    language,
    `Bonjour ${userFirstName}. Je peux t’aider à comprendre un métier, réfléchir à tes centres d’intérêt ou préparer une question sur tes études.`,
    `Hello ${userFirstName}. I can help you understand a career, explore your interests or think about your studies.`,
    `مرحباً ${userFirstName}. يمكنني مساعدتك على فهم مهنة، واستكشاف اهتماماتك، والتفكير في دراستك.`,
  );

  const conversation: ChatMessage[] = [
    { from: "assistant", text: welcomeMessage },
    ...thread,
  ];
  const quickQuestions = [
    localized(
      language,
      "Quelles filières après le bac scientifique ?",
      "Which study paths follow a science-focused high school diploma?",
      "ما المسارات الدراسية بعد البكالوريا العلمية؟",
    ),
    localized(
      language,
      "Comment améliorer ma note de français ?",
      "How can I improve my language skills?",
      "كيف يمكنني تحسين مستواي في اللغات؟",
    ),
    localized(
      language,
      "Quelles écoles pour devenir ingénieur ?",
      "What schools can lead to an engineering career?",
      "ما المدارس التي تساعدني على أن أصبح مهندساً؟",
    ),
  ];

  const sendMessage = async () => {
    const content = message.trim();
    if (!content || isSending) return;
    setError("");
    setThread((current) => [...current, { from: "user", text: content }]);
    setMessage("");
    setIsSending(true);
    try {
      const response = demoMode
        ? {
            reply: localized(
              language,
              `Merci pour ta question ! D’après les données en direct de ${userFirstName} (moyenne ${demoSummary?.average ?? 0}/20, intérêt principal : ${demoSummary?.topInterest ?? "—"}), la piste « ${demoSummary?.topCareer ?? "—"} » mérite d’être explorée. Les réponses IA complètes sont disponibles dans l’espace connecté.`,
              `Thanks for your question! Based on ${userFirstName}'s live demo data (average ${demoSummary?.average ?? 0}/20, top interest: ${demoSummary?.topInterest ?? "—"}), "${demoSummary?.topCareer ?? "—"}" is a strong path to explore. Full AI replies run in the signed-in workspace.`,
              `شكراً على سؤالك! بناءً على بيانات ${userFirstName} المباشرة (المعدل ${demoSummary?.average ?? 0}/20، أبرز اهتمام: ${demoSummary?.topInterest ?? "—"})، مسار "${demoSummary?.topCareer ?? "—"}" يستحق الاستكشاف.`,
            ),
          }
        : await careerApi.sendAssistantMessage(content, language);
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
    <>
      <div className="page-heading">
        <div>
          <h1>{localized(language, "Assistant", "Assistant", "المساعد")}</h1>
          <p>
            {localized(
              language,
              "Pose tes questions sur les filières, les écoles et les métiers.",
              "Ask questions about study paths, schools and careers.",
              "اسأل عن المسارات الدراسية والمدارس والمهن.",
            )}
          </p>
        </div>
      </div>

      <div className="assistant-layout">
        <section className="chat-panel">
          <div className="chat-status">
            <span />
            {localized(language, "Conversation", "Conversation", "المحادثة")}
            <small>
              {localized(
                language,
                "Les réponses sont des pistes",
                "Guidance, not final decisions",
                "إجابات إرشادية وليست قرارات نهائية",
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
              aria-label={t.message}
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
        <section className="panel faq-panel">
          <div className="design-panel-heading">
            <h2>{localized(language, "Questions fréquentes", "Frequently asked", "أسئلة شائعة")}</h2>
            <p>{localized(language, "Touche une question pour la préparer", "Select a question to get started", "اختر سؤالاً للبدء")}</p>
          </div>
          <div className="faq-list">
            {quickQuestions.map((question) => (
              <button
                key={question}
                onClick={() => setMessage(question)}
                type="button"
              >
                {question}
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

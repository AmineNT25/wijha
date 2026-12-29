"use client";

import React, { useCallback, useEffect, useState } from "react";
import { localized, spaceCopy } from "@/data/spacesCopy";
import { careerApi } from "@/services/careerApi";
import type { Language } from "@/types/career";

interface AssistantPageProps {
  language: Language;
  userFirstName: string;
}

interface ChatMessage {
  from: "assistant" | "user";
  text: string;
}

export function AssistantPage({
  language,
  userFirstName,
}: AssistantPageProps) {
  const t = spaceCopy[language];
  const [message, setMessage] = useState("");
  const [thread, setThread] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [historyStatus, setHistoryStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  const loadHistory = useCallback(async () => {
    setHistoryStatus("loading");
    try {
      const items = await careerApi.getAssistantHistory();
      setThread(
        items.map((item) => ({
          from: item.role === "assistant" ? "assistant" : "user",
          text: item.content,
        })),
      );
      setHistoryStatus("ready");
    } catch {
      setHistoryStatus("error");
    }
  }, []);

  useEffect(() => {
    // Intentional fetch-on-mount: load saved history once when the page opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadHistory();
  }, [loadHistory]);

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
    // Add the user message and an empty assistant bubble to stream into.
    setThread((current) => [
      ...current,
      { from: "user", text: content },
      { from: "assistant", text: "" },
    ]);
    setMessage("");
    setIsSending(true);
    try {
      await careerApi.streamAssistantMessage(content, language, (chunk) => {
        setThread((current) => {
          const copy = [...current];
          const last = copy[copy.length - 1];
          if (last && last.from === "assistant") {
            copy[copy.length - 1] = { ...last, text: last.text + chunk };
          }
          return copy;
        });
      });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : localized(language, "Une erreur est survenue.", "Something went wrong.", "حدث خطأ."),
      );
      // Drop the empty assistant bubble if nothing streamed.
      setThread((current) => {
        const copy = [...current];
        const last = copy[copy.length - 1];
        if (last && last.from === "assistant" && last.text === "") copy.pop();
        return copy;
      });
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
          <div className="messages" aria-live="polite" aria-busy={historyStatus === "loading"}>
            {historyStatus === "loading" ? (
              <p className="assistant message-loading">
                {localized(
                  language,
                  "Chargement de ta conversation…",
                  "Loading your conversation…",
                  "جارٍ تحميل محادثتك…",
                )}
              </p>
            ) : historyStatus === "error" ? (
              <div className="message-history-error">
                <p className="assistant message-error">
                  {localized(
                    language,
                    "Impossible de charger l’historique.",
                    "Could not load your history.",
                    "تعذّر تحميل سجل المحادثة.",
                  )}
                </p>
                <button
                  className="secondary-button"
                  onClick={() => void loadHistory()}
                  type="button"
                >
                  {localized(language, "Réessayer", "Retry", "إعادة المحاولة")}
                </button>
              </div>
            ) : (
              <>
                {conversation.map((item, index) => (
                  <p className={item.from} key={`${item.from}-${index}`}>
                    {item.text}
                  </p>
                ))}
                {thread.length === 0 ? (
                  <p className="message-empty">
                    {localized(
                      language,
                      "Aucun message pour l’instant. Pose ta première question.",
                      "No messages yet. Ask your first question.",
                      "لا توجد رسائل بعد. اطرح سؤالك الأول.",
                    )}
                  </p>
                ) : null}
                {error ? <p className="assistant message-error">{error}</p> : null}
              </>
            )}
          </div>
          <div className="message-form">
            <input
              aria-label={t.message}
              disabled={historyStatus === "loading"}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void sendMessage();
              }}
              placeholder={t.message}
              value={message}
            />
            <button
              disabled={isSending || historyStatus === "loading"}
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

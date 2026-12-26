"use client";

import React, { useState } from "react";
import { localized } from "@/data/spacesCopy";
import type { Language } from "@/types/career";
import type { DemoSession, DemoSnapshot } from "@/types/demo";
import type { SyncStatus } from "@/hooks/useLiveDemo";
import { DemoConfirmDialog, DemoModal } from "./DemoModal";

interface DemoToolbarProps {
  language: Language;
  snapshot: DemoSnapshot;
  session: DemoSession | null;
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
  syncStatus: SyncStatus;
  busy: boolean;
  onSignIn: (accountId: string, passcode?: string) => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onReset: () => Promise<boolean>;
  onRefresh: () => void;
}

export function DemoToolbar({
  language,
  snapshot,
  session,
  selectedStudentId,
  onSelectStudent,
  syncStatus,
  busy,
  onSignIn,
  onSignOut,
  onReset,
  onRefresh,
}: DemoToolbarProps) {
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [pendingAdminId, setPendingAdminId] = useState<string | null>(null);

  const syncLabel = {
    loading: localized(language, "Connexion…", "Connecting…", "جارٍ الاتصال…"),
    realtime: localized(language, "Temps réel", "Realtime", "مباشر"),
    synced: localized(language, "Synchronisé", "Live sync", "متزامن"),
    syncing: localized(language, "Mise à jour…", "Syncing…", "جارٍ التحديث…"),
    error: localized(language, "Reconnexion…", "Reconnecting…", "إعادة الاتصال…"),
  }[syncStatus];

  const storageLabel =
    snapshot.meta.storageDriver === "supabase"
      ? "Supabase PostgreSQL"
      : localized(language, "SQLite local (dev)", "Local SQLite (dev)", "SQLite محلي (تطوير)");

  const roleBadge = (role: string) => {
    if (role === "admin")
      return localized(language, "Admin Démo", "Demo Admin", "مشرف تجريبي");
    if (role === "parent")
      return localized(language, "Parent Démo", "Demo Parent", "ولي أمر تجريبي");
    return localized(language, "Élève Démo", "Demo Student", "تلميذ تجريبي");
  };

  const handleSelectAccount = async (accountId: string, role: string) => {
    if (role === "admin" && snapshot.adminPasscodeRequired) {
      setPendingAdminId(accountId);
      return;
    }
    const ok = await onSignIn(accountId);
    if (ok) {
      setAccountModalOpen(false);
      setPendingAdminId(null);
      setPasscode("");
    }
  };

  const handleAdminSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!pendingAdminId) return;
    const ok = await onSignIn(pendingAdminId, passcode);
    if (ok) {
      setAccountModalOpen(false);
      setPendingAdminId(null);
      setPasscode("");
    }
  };

  return (
    <>
      <section
        className="demo-toolbar"
        aria-label={localized(
          language,
          "Contrôles de la démonstration partagée",
          "Shared live demo controls",
          "عناصر تحكم العرض المباشر المشترك",
        )}
      >
        <div className="demo-toolbar-top">
          <div className="demo-badge-group">
            <span className="demo-live-pill">
              <i className={`demo-sync-dot ${syncStatus}`} />
              {localized(language, "DÉMO EN DIRECT", "LIVE DEMO", "عرض مباشر")}
            </span>
            <span className="demo-meta-chip">
              {syncLabel} · v{snapshot.meta.revision}
            </span>
            <span className="demo-meta-chip">{storageLabel}</span>
          </div>

          <div className="demo-toolbar-actions">
            <label className="demo-student-picker">
              <span>{localized(language, "Élève :", "Student:", "التلميذ:")}</span>
              <select
                aria-label={localized(
                  language,
                  "Sélectionner l’élève affiché",
                  "Select active demo student",
                  "اختر التلميذ النشط",
                )}
                onChange={(e) => onSelectStudent(e.target.value)}
                value={selectedStudentId}
              >
                {snapshot.students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.fullName} ({st.schoolLevel})
                  </option>
                ))}
              </select>
            </label>

            <button
              className="demo-btn-ghost"
              disabled={busy}
              onClick={onRefresh}
              title={localized(language, "Actualiser", "Refresh", "تحديث")}
              type="button"
            >
              ↻
            </button>

            {session ? (
              <button
                className="demo-session-button"
                onClick={() => setAccountModalOpen(true)}
                type="button"
              >
                <strong>{session.fullName}</strong>
                <span>{roleBadge(session.role)}</span>
              </button>
            ) : (
              <button
                className="primary-button demo-compact-btn"
                onClick={() => setAccountModalOpen(true)}
                type="button"
              >
                {localized(
                  language,
                  "Se connecter (démo)",
                  "Demo sign in",
                  "دخول تجريبي",
                )}
              </button>
            )}

            {session?.role === "admin" ? (
              <button
                className="demo-btn-danger-outline"
                disabled={busy}
                onClick={() => setResetConfirmOpen(true)}
                type="button"
              >
                {localized(language, "Réinitialiser", "Reset demo", "إعادة الضبط")}
              </button>
            ) : null}
          </div>
        </div>

        <p className="demo-toolbar-note" role="note">
          {localized(
            language,
            "Environnement de démonstration partagé : les données sont fictives et visibles par tous les visiteurs en temps réel.",
            "Shared live demonstration environment: all records are fictional and changes sync to every visitor in real time.",
            "بيئة عرض مباشر مشتركة: جميع البيانات افتراضية وتظهر التعديلات لجميع الزوار فوراً.",
          )}{" "}
          {!session
            ? localized(
                language,
                "Connectez-vous avec un compte fictif pour ajouter, modifier ou supprimer.",
                "Sign in with a fictional demo account to create, edit, or delete records.",
                "سجّل الدخول بحساب تجريبي افتراضي لإضافة أو تعديل أو حذف السجلات.",
              )
            : session.role === "admin"
              ? localized(
                  language,
                  "Mode administrateur actif : vous pouvez réinitialiser les données.",
                  "Demo admin active: you have permission to reset the shared dataset.",
                  "وضع المشرف نشط: لديك صلاحية إعادة ضبط البيانات المشتركة.",
                )
              : localized(
                  language,
                  "Seul l’administrateur de démo peut réinitialiser le jeu de données.",
                  "Only the demo administrator can reset the dataset.",
                  "فقط مشرف العرض التجريبي يمكنه إعادة ضبط البيانات.",
                )}
        </p>
      </section>

      <DemoModal
        language={language}
        onClose={() => {
          setAccountModalOpen(false);
          setPendingAdminId(null);
          setPasscode("");
        }}
        open={accountModalOpen}
        title={localized(
          language,
          "Comptes fictifs de démonstration",
          "Fictional demo accounts",
          "حسابات تجريبية افتراضية",
        )}
      >
        <p className="demo-confirm-copy">
          {localized(
            language,
            "Ces comptes sont strictement fictifs et séparés des vrais comptes Supabase Auth (/sign-in).",
            "These accounts are strictly fictional and isolated from real Supabase Auth accounts (/sign-in).",
            "هذه الحسابات افتراضية بالكامل ومنفصلة عن حسابات Supabase الحقيقية.",
          )}
        </p>

        {pendingAdminId ? (
          <form className="demo-form" onSubmit={(e) => void handleAdminSubmit(e)}>
            <label>
              <span>
                {localized(
                  language,
                  "Code d’accès admin démo",
                  "Demo admin passcode",
                  "رمز مشرف العرض",
                )}
              </span>
              <input
                autoFocus
                onChange={(e) => setPasscode(e.target.value)}
                required
                type="password"
                value={passcode}
              />
            </label>
            <div className="demo-modal-actions">
              <button
                className="demo-btn-ghost"
                onClick={() => {
                  setPendingAdminId(null);
                  setPasscode("");
                }}
                type="button"
              >
                {localized(language, "Retour", "Back", "رجوع")}
              </button>
              <button className="primary-button" disabled={busy} type="submit">
                {localized(language, "Valider", "Continue", "متابعة")}
              </button>
            </div>
          </form>
        ) : (
          <div className="demo-account-list">
            {snapshot.availableAccounts.map((acc) => {
              const isCurrent = session?.userId === acc.id;
              return (
                <button
                  className={`demo-account-card ${isCurrent ? "active" : ""}`}
                  disabled={busy}
                  key={acc.id}
                  onClick={() => void handleSelectAccount(acc.id, acc.role)}
                  type="button"
                >
                  <div>
                    <strong>{acc.fullName}</strong>
                    <span className="demo-role-tag">{roleBadge(acc.role)}</span>
                  </div>
                  <small>{acc.email}</small>
                  <p>{acc.description[language]}</p>
                </button>
              );
            })}
            {session ? (
              <button
                className="demo-btn-ghost"
                disabled={busy}
                onClick={async () => {
                  await onSignOut();
                  setAccountModalOpen(false);
                }}
                type="button"
              >
                {localized(
                  language,
                  "Passer en lecture seule (déconnexion démo)",
                  "Switch to read-only (demo sign out)",
                  "التبديل إلى القراءة فقط (خروج تجريبي)",
                )}
              </button>
            ) : null}
          </div>
        )}
      </DemoModal>

      <DemoConfirmDialog
        busy={busy}
        confirmLabel={localized(
          language,
          "Restaurer les données d’origine",
          "Restore original dataset",
          "استعادة البيانات الأصلية",
        )}
        danger
        language={language}
        message={localized(
          language,
          "Toutes les modifications actuelles (élèves, écoles, notes, intérêts, carrières, objectifs) seront supprimées et remplacées par le jeu de données fictif initial pour tous les visiteurs connectés.",
          "All current changes (students, schools, grades, interests, careers, goals) will be cleared and restored to the initial fictional dataset for every connected visitor.",
          "سيتم مسح جميع التعديلات الحالية واستعادة مجموعة البيانات الافتراضية الأصلية لجميع الزوار المتصلين.",
        )}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={async () => {
          const ok = await onReset();
          if (ok) setResetConfirmOpen(false);
        }}
        open={resetConfirmOpen}
        title={localized(
          language,
          "Réinitialiser la démo partagée ?",
          "Reset shared demo dataset?",
          "إعادة ضبط العرض المشترك؟",
        )}
      />
    </>
  );
}

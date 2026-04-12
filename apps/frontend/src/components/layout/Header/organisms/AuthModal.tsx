import { type FormEvent, useMemo, useState } from "react";

import { AuthInput } from "@/components/layout/Header/atoms/AuthInput";
import Modal from "@/components/ui/Modal";
import { HEADER_CONTENT } from "@/consts/header";

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
};

type AuthMode = "login" | "register";

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const modalContent = useMemo(
    () => (mode === "login" ? HEADER_CONTENT.authModal.login : HEADER_CONTENT.authModal.register),
    [mode],
  );

  const isRegisterMode = mode === "register";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const handleToggleMode = () => {
    setMode((currentMode) => (currentMode === "login" ? "register" : "login"));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={modalContent.title}
      description={modalContent.description}
      size="sm"
      contentClassName="space-y-6"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {isRegisterMode && (
          <AuthInput id="name" label={HEADER_CONTENT.authModal.fields.name} type="text" />
        )}

        <AuthInput id="email" label={HEADER_CONTENT.authModal.fields.email} type="email" />
        <AuthInput id="password" label={HEADER_CONTENT.authModal.fields.password} type="password" />

        <button
          type="submit"
          className="w-full rounded-xl bg-brand-primary px-5 py-3 text-sm font-bold text-neutral-text-strong transition-colors hover:bg-brand-primary-hover"
        >
          {modalContent.submitLabel}
        </button>
      </form>

      <p className="text-center text-sm text-neutral-text-muted">
        {modalContent.switchPrompt}{" "}
        <button
          type="button"
          onClick={handleToggleMode}
          className="font-semibold text-brand-primary transition-colors hover:text-brand-primary-hover"
        >
          {modalContent.switchLabel}
        </button>
      </p>
    </Modal>
  );
}

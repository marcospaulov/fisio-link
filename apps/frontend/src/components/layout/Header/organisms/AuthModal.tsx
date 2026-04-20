import { useMemo, useState } from "react";

import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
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

  const handleToggleMode = () => {
    setMode((currentMode) => (currentMode === "login" ? "register" : "login"));
  };

  const handleSubmitSuccess = () => {
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={modalContent.title}
      description={modalContent.description}
      size="sm"
      closeOnOverlayClick={false}
      closeOnEscape={false}
      contentClassName="space-y-6"
    >
      {isRegisterMode ? (
        <RegisterForm onSubmitSuccess={handleSubmitSuccess} submitLabel={modalContent.submitLabel} />
      ) : (
        <LoginForm onSubmitSuccess={handleSubmitSuccess} submitLabel={modalContent.submitLabel} />
      )}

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

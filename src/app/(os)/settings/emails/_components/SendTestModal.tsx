"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";
import { Button, Modal, controlClass, useToast } from "@/components/ui";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * "Send me this one." Every e-mail tool has it because a preview cannot show
 * what an actual inbox does to your HTML. Mocked here: the send takes a moment
 * and then says where it went.
 */
export function SendTestModal({ open, onClose, defaultTo, kindName }: { open: boolean; onClose: () => void; defaultTo: string; kindName: string }) {
  const t = useTranslations("emails");
  const toast = useToast();
  const id = useId();
  const [typed, setTyped] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [touched, setTouched] = useState(false);
  const to = typed ?? defaultTo;
  const bad = !EMAIL.test(to.trim());

  const close = () => {
    setTyped(null);
    setTouched(false);
    onClose();
  };
  const send = async () => {
    setTouched(true);
    if (bad) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 700));
    setSending(false);
    toast.success(t("test.sent", { email: to.trim() }));
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="sm"
      title={t("test.title")}
      description={t("test.description", { name: kindName })}
      footer={
        <div className="flex justify-end gap-tight">
          <Button variant="secondary" onClick={close} disabled={sending}>
            {t("test.cancel")}
          </Button>
          <Button onClick={send} loading={sending} icon={<Send size={16} strokeWidth={1.5} aria-hidden />}>
            {t("test.send")}
          </Button>
        </div>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="flex flex-col gap-tight"
      >
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {t("test.to")}
        </label>
        <input
          id={id}
          type="email"
          autoComplete="email"
          autoFocus
          value={to}
          onChange={(e) => setTyped(e.target.value)}
          aria-invalid={(touched && bad) || undefined}
          aria-describedby={`${id}-note`}
          className={controlClass(touched && bad)}
        />
        <p id={`${id}-note`} className={touched && bad ? "text-xs text-danger" : "text-xs text-muted"}>
          {touched && bad ? t("test.invalid") : t("test.note")}
        </p>
      </form>
    </Modal>
  );
}

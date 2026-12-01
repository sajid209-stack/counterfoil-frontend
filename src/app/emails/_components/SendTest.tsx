"use client";

import { useId, useState } from "react";
import { Send } from "lucide-react";
import { Button, Modal, controlClass, useToast } from "@/components/ui";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** "Send me this one." Mocked: it takes a moment and then says where it went. */
export function SendTest({ open, onClose, name }: { open: boolean; onClose: () => void; name: string }) {
  const toast = useToast();
  const id = useId();
  const [to, setTo] = useState("");
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const bad = !EMAIL.test(to.trim());

  const close = () => {
    setTo("");
    setTouched(false);
    onClose();
  };
  const send = async () => {
    setTouched(true);
    if (bad) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 700));
    setSending(false);
    toast.success(`Test sent to ${to.trim()}.`);
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="sm"
      title="Send a test"
      description={`Sends “${name}” with sample details.`}
      footer={
        <div className="flex justify-end gap-tight">
          <Button variant="secondary" onClick={close} disabled={sending}>
            Cancel
          </Button>
          <Button onClick={send} loading={sending} icon={<Send size={16} strokeWidth={1.5} aria-hidden />}>
            Send test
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
          Send to
        </label>
        <input
          id={id}
          type="email"
          autoComplete="email"
          autoFocus
          value={to}
          onChange={(e) => setTo(e.target.value)}
          aria-invalid={(touched && bad) || undefined}
          className={controlClass(touched && bad)}
        />
        <p className={touched && bad ? "text-xs text-danger" : "text-xs text-muted"}>
          {touched && bad ? "Enter a full e-mail address." : "Nothing is really sent from this page."}
        </p>
      </form>
    </Modal>
  );
}

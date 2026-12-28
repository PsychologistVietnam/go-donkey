import { useRef, useState } from "react";

const fallbackMessage = "We could not send your message right now. Please try again later.";

export function useInquirySubmission(type) {
  const inFlight = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function submit(event, onSuccess) {
    event.preventDefault();
    if (inFlight.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    inFlight.current = true;
    setIsSubmitting(true);
    setFeedback("");

    try {
      const response = await fetch("/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fields), type }),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        setFeedback(result.message || fallbackMessage);
        return;
      }

      form.reset();
      onSuccess?.();
      setFeedback("Thank you. Your message has been sent.");
    } catch {
      setFeedback(fallbackMessage);
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  }

  return { submit, feedback, isSubmitting, clearFeedback: () => setFeedback("") };
}

"use client";
/**
 * The feedback mail (MQ-4). Its subject says where the visitor came from
 * (?src=, read on the client so the page stays static); see feedbackSubject.
 */
import { useSearchParams } from "next/navigation";
import { feedbackSubject, mailto } from "../_lib/meridian";

export default function FeedbackLink({ className, children }: { className: string; children: React.ReactNode }) {
  const subject = feedbackSubject(useSearchParams().get("src"));
  return (
    <a href={mailto(subject)} className={className}>
      {children}
    </a>
  );
}

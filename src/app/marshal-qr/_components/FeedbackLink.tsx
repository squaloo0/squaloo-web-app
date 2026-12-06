"use client";
/**
 * The feedback mail (MQ-4). Its subject says where the visitor came from
 * (?src=, read on the client so the page stays static), and its body opens
 * with three questions; see feedbackMailto.
 */
import { useSearchParams } from "next/navigation";
import { feedbackMailto } from "../_lib/meridian";

export default function FeedbackLink({ className, children }: { className: string; children: React.ReactNode }) {
  const href = feedbackMailto(useSearchParams().get("src"));
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

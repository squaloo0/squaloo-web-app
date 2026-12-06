/**
 * /marshal-qr: the founder story page, and the prop that goes to events and on
 * stage (MQ-1 to MQ-9, Notion Rulings, 2026-12-06). The go board is a working
 * QR code that resolves here. It is not the main landing page.
 *
 * The order is the story: the board built the hard way (with the 2024
 * visualizer live), what it taught (simple parts), where it led (a technician
 * at 6:40 AM, then /solomon), feedback, the newsletter, where to go next. An
 * event strip shows under the headline only when ../_data/event.ts sets one.
 * The v1.0 portfolio that lived here is at /marshal-qr/archive, unchanged.
 *
 * Static on purpose: nothing here reads the request, so the page is built
 * once and served from the edge. The scan source rides in as ?src= and only
 * the feedback link and the signup form read it, on the client. Visits are
 * counted by the site's existing server-side instrument (src/middleware.ts),
 * by path; see ../_lib/meridian.ts for why each source is a path.
 */
import type { Metadata } from "next";
import Hero from "../_sections/Hero";
import EventStrip from "../_sections/EventStrip";
import HardWay from "../_sections/HardWay";
import SimpleParts from "../_sections/SimpleParts";
import OnTheFloor from "../_sections/OnTheFloor";
import Feedback from "../_sections/Feedback";
import Subscribe from "@/components/newsletter/Subscribe";
import WhereNext from "../_sections/WhereNext";
import Footer from "../_sections/Footer";

const TITLE = "Marshal Aldoph · You scanned a go board";
const DESCRIPTION =
  "A QR code built by hand on a go board, and how it led to Solomon: answers at the machine, offline, on hardware the plant owns.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  metadataBase: new URL("https://squaloo.com"),
  alternates: { canonical: "/marshal-qr" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/marshal-qr", siteName: "Squaloo", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true },
};

export default function MarshalQrFrontDoor() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-sq-ground font-sans text-sq-ink">
      <Hero />
      <EventStrip />
      <main>
        <HardWay />
        <SimpleParts />
        <OnTheFloor />
        <Feedback />
        <Subscribe page="marshal-qr" />
        <WhereNext />
      </main>
      <Footer />
    </div>
  );
}

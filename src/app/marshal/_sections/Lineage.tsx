/**
 * Where we came from: the house's lineage, moved here from the root page
 * (SQU-482). The last card is Solomon's, so it carries the blue.
 */
import { HOME } from "../_data/home";
import { MONO } from "../_components/styles";
import { Eyebrow, H2, WRAP } from "@/components/house/ui";

export default function Lineage() {
  const { eyebrow, heading, cards, now } = HOME.lineage;
  return (
    <section id="lineage" className="scroll-mt-20 border-t border-sq-rule">
      <div className={`${WRAP} flex flex-col gap-8 py-16 md:py-20`}>
        <div className="flex flex-col gap-3">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className={`${H2} max-w-[820px]`}>{heading}</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <div key={c.k} className="flex flex-col gap-2 rounded-sq-md border border-sq-rule bg-sq-card p-5 sm:p-6">
              <p className={`m-0 ${MONO} text-sq-label`}>{c.k}</p>
              <p className="m-0 text-base font-extrabold leading-[1.3]">{c.t}</p>
            </div>
          ))}
          <div className="flex flex-col gap-2 rounded-sq-md border-2 border-solomon-blue bg-sq-card p-5 sm:p-6">
            <p className={`m-0 ${MONO} text-solomon-blue`}>{now.k}</p>
            <p className="m-0 text-base font-extrabold leading-[1.3]">{now.t}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

import g from "./AgeGate.module.css";
import Bulbs from "./Bulbs";
import { Wordmark } from "./Chrome";
import { LEGAL_AGE } from "@/lib/age";
import { SHOP_STREET } from "@/lib/shop";

/**
 * The date-of-birth form. A plain POST to /api/age, so it works with
 * scripting off; the date is judged on the server, not here.
 *
 * The fields are `inputMode="numeric"` rather than `type="number"`: a spinner
 * on a birth year is nonsense, and number inputs drop the leading zero a
 * two-digit month is made of.
 */
export function AgeForm({
  next,
  invalid = false,
  autoFocus = false,
}: {
  next: string;
  invalid?: boolean;
  autoFocus?: boolean;
}) {
  return (
    <form className={g.form} action="/api/age" method="POST">
      <input type="hidden" name="next" value={next} />
      <div className={g.fields}>
        <label className={g.field}>
          <span className={g.fieldLabel}>MM</span>
          <input
            className={g.input}
            name="month"
            inputMode="numeric"
            autoComplete="bday-month"
            maxLength={2}
            placeholder="04"
            required
            autoFocus={autoFocus}
            aria-invalid={invalid || undefined}
          />
        </label>
        <span className={g.slash} aria-hidden="true">
          /
        </span>
        <label className={g.field}>
          <span className={g.fieldLabel}>DD</span>
          <input
            className={g.input}
            name="day"
            inputMode="numeric"
            autoComplete="bday-day"
            maxLength={2}
            placeholder="18"
            required
            aria-invalid={invalid || undefined}
          />
        </label>
        <span className={g.slash} aria-hidden="true">
          /
        </span>
        <label className={`${g.field} ${g.fieldYear}`}>
          <span className={g.fieldLabel}>YYYY</span>
          <input
            className={g.input}
            name="year"
            inputMode="numeric"
            autoComplete="bday-year"
            maxLength={4}
            placeholder="1996"
            required
            aria-invalid={invalid || undefined}
          />
        </label>
      </div>

      {invalid ? (
        <p className={g.error} role="alert">
          That date doesn&rsquo;t exist. Check the day and month.
        </p>
      ) : null}

      <button className={g.enter} type="submit">
        Enter
      </button>
    </form>
  );
}

/**
 * The 21+ check, in front of every page until it is passed (Gokhan,
 * 2026-11-29: "21+ verification first before entering the website").
 *
 * An overlay, NOT a redirect to /age. The page underneath is still rendered
 * in full, so Google indexes the real page (it treats a legally required age
 * interstitial as acceptable) rather than a noindex gate on every URL. The
 * root layout marks that page `inert`, so a visitor can neither click nor tab
 * to anything behind the gate.
 *
 * Shown or not by the proxy's single verified bit (src/proxy.ts), which keeps
 * the two-variants-per-URL caching intact.
 */
export default function AgeGate({ next }: { next: string }) {
  return (
    <div
      className={g.overlay}
      data-age-gate=""
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className={g.card}>
        <div className={g.lockup}>
          <Wordmark size="lg" />
        </div>
        <p className={g.eyebrow}>Open 24 hours · {SHOP_STREET}</p>
        <Bulbs />
        <h2 className={g.title} id="age-gate-title">
          Must be {LEGAL_AGE} or older
        </h2>
        <p className={g.body}>
          Enter your date of birth to come in. We check ID again at the counter
          and when a runner hands an order over.
        </p>
        <AgeForm next={next} autoFocus />
        <Bulbs />
        <p className={g.legal}>
          {LEGAL_AGE}+ only. Nicotine is an addictive chemical. We do not ship —
          local delivery only, and ID is checked at handoff. Hemp products sold
          in compliance with Nevada law.
        </p>
      </div>
    </div>
  );
}

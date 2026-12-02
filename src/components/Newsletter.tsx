"use client";

import { useRef, useState } from "react";
import { site } from "~/content/site";
import { confettiFrom } from "~/lib/confetti";

// Fixed star positions (seeded), so server and browser render the same sky.
function stars(count: number) {
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: count }, () => ({
    left: `${(2 + r() * 96).toFixed(1)}%`,
    top: `${(5 + r() * 88).toFixed(1)}%`,
    delay: `${(r() * 3).toFixed(2)}s`,
    scale: (0.7 + r() * 0.6).toFixed(2),
  }));
}
const SKY = stars(14);

/** A 4 am sky with twinkling stars and the sign-up form. */
export function Newsletter() {
  const { newsletter } = site;
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const button = useRef<HTMLButtonElement>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setState("error");
      return;
    }
    // Connect your email provider here (see README, "Newsletter").
    setState("done");
    if (button.current) confettiFrom(button.current);
  };

  return (
    <section id="newsletter" className="newsletter">
      <div className="sky" aria-hidden="true">
        {SKY.map((st, i) => (
          <span
            key={i}
            className="star"
            style={
              {
                left: st.left,
                top: st.top,
                "--d": st.delay,
                "--s": st.scale,
              } as React.CSSProperties
            }
          />
        ))}
        <span className="shooting" style={{ left: "8%", top: "12%" }} />
        <span
          className="shooting"
          style={{ left: "55%", top: "18%", animationDelay: "2s" }}
        />
      </div>
      <div className="gutter newsletter-inner">
        <div>
          <p className="eyebrow" data-fade>
            {newsletter.eyebrow}
          </p>
          <h2 className="h2" data-fade>
            {newsletter.heading}
          </h2>
          <p data-fade>{newsletter.body}</p>
        </div>
        <form className="nl-form" onSubmit={submit} noValidate data-fade>
          <label htmlFor="nl-email" className="sr-only">
            {newsletter.label}
          </label>
          <input
            id="nl-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={newsletter.placeholder}
            aria-invalid={state === "error" || undefined}
            aria-describedby="nl-status"
            onInput={() => state === "error" && setState("idle")}
          />
          <button ref={button} type="submit">
            {newsletter.button}
          </button>
          <p id="nl-status" className="nl-status" role="status">
            {state === "done"
              ? newsletter.success
              : state === "error"
                ? newsletter.error
                : ""}
          </p>
        </form>
      </div>
    </section>
  );
}

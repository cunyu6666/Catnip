import { Link } from "@tanstack/solid-router";
import { For, Show } from "solid-js";
import { EXTERNAL_LINK_REL } from "../../lib/landing-links";
import { createLandingReveal } from "./createLandingReveal";
import { LandingIcon } from "./LandingIcon";
import { useLandingText } from "./LandingText";
import { useSitePath } from "./SiteText";

export function FaqSection() {
  let sectionRef: HTMLElement | undefined;
  const revealed = createLandingReveal(() => sectionRef);
  const landing = useLandingText();
  const path = useSitePath();
  const text = () => landing().faq;

  return (
    <section
      ref={sectionRef}
      class="landing-section landing-faq"
      aria-labelledby="faq-title"
      data-revealed={revealed() ? "true" : "false"}
    >
      <div class="landing-section-inner">
        <div class="landing-faq-layout">
          <header class="landing-section-heading landing-faq-heading">
            <h2 id="faq-title">{text().title}</h2>
            <p>{text().description}</p>
            <Link class="landing-faq-contact" to={path("/contact")}>
              {text().contact}
              <LandingIcon name="arrow-right" class="landing-faq-contact-icon" />
            </Link>
          </header>
          <div class="landing-faq-body">
            <div class="compare-faq-list">
              <For each={text().questions}>
                {(entry, index) => (
                  <details class="compare-faq-item" style={{ "--landing-index": index() }}>
                    <summary class="compare-faq-question">
                      {entry.question}
                      <LandingIcon name="chevron-down" class="compare-faq-chevron" />
                    </summary>
                    <p class="compare-faq-answer">
                      {entry.answer}
                      <Show when={entry.link}>
                        {(link) => (
                          <>
                            {" "}
                            <a href={link().href} target="_blank" rel={EXTERNAL_LINK_REL}>
                              {link().label}
                            </a>
                          </>
                        )}
                      </Show>
                    </p>
                  </details>
                )}
              </For>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

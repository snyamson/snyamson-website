import type { CSSProperties } from "react";

import { resolveIcon } from "@/lib/icons";
import type { ProcessStep } from "@/lib/queries";

export function Process({ steps }: { steps: ProcessStep[] }) {
  if (steps.length === 0) return null;

  return (
    <section id="process" className="wrap">
      <div className="head">
        <div>
          <h2>My process</h2>
          <p className="lede">A clear roadmap to the answer.</p>
        </div>
      </div>
      {/* The staircase indent is spread so the last step always fits. */}
      <div className="stairs">
        {steps.map((step, index) => {
          const Icon = resolveIcon(step.icon);
          const k = steps.length > 5 ? (index * 4) / (steps.length - 1) : index;
          return (
            <div key={step._id} style={{ "--k": k } as CSSProperties}>
              <i>{String(index + 1).padStart(2, "0")}</i>
              <div>
                <Icon className="ico" strokeWidth={1.5} aria-hidden />
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

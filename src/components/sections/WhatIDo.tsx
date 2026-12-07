import { resolveIcon } from "@/lib/icons";
import type { Speciality } from "@/lib/queries";

export function WhatIDo({ specialities }: { specialities: Speciality[] }) {
  if (specialities.length === 0) return null;

  return (
    <section id="what-i-do" className="wrap">
      <div className="split">
        <div className="side">
          <div className="label">What I do</div>
          <h2>Model. Test. Report.</h2>
          <p className="lede">
            End-to-end data work, from the field form to the figure a donor signs off on.
          </p>
        </div>
        <div>
          {specialities.map((item) => {
            const Icon = resolveIcon(item.icon);
            return (
              <div key={item._id} className="line">
                <Icon className="ico" strokeWidth={1.5} aria-hidden />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

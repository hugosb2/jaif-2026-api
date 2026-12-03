import React from "react";
export function Reveal({ children: d, delay: v = 0, className: f = "" }) {
  const R = React.useRef(null),
    [I, T] = React.useState(!1);
  React.useEffect(() => {
    const E = R.current;
    if (!E) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      T(!0);
      return;
    }
    const S = new IntersectionObserver(
      (F) => {
        F[0].isIntersecting && (T(!0), S.disconnect());
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      },
    );
    S.observe(E);
    return () => {
      return S.disconnect();
    };
  }, []);
  return (
    <div
      ref={R}
      className={(I ? "reveal reveal-visible" : "reveal") + " " + f}
      style={{
        transitionDelay: I ? v + "ms" : "0ms",
      }}
    >
      {d}
    </div>
  );
}

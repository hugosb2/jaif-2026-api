import React from "react";
export function Counter({ value: d, duration: v = 900 }) {
  const f = React.useRef(null),
    [R, I] = React.useState("0");
  React.useEffect(() => {
    const T = f.current;
    if (!T) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      I(String(d));
      return;
    }
    let E = 0,
      S = !1;
    const F = () => {
        const z = Number(d),
          L = performance.now(),
          _ = (W) => {
            const K = Math.min(1, (W - L) / v),
              D = 1 - Math.pow(1 - K, 3);
            I(String(Math.round(z * D)));
            K < 1 && (E = requestAnimationFrame(_));
          };
        E = requestAnimationFrame(_);
      },
      M = new IntersectionObserver(
        (z) => {
          z[0].isIntersecting && !S && ((S = !0), F(), M.disconnect());
        },
        {
          threshold: 0.5,
        },
      );
    M.observe(T);
    return () => {
      M.disconnect();
      cancelAnimationFrame(E);
    };
  }, [d, v]);
  return <span ref={f}>{R}</span>;
}

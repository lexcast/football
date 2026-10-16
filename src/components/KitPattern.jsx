import { patternShapes } from "../lib/kit";

/** The shirt's pattern (stripes, hoops, sash…) drawn in `color` over the card. */
const KitPattern = ({ pattern, color }) => {
  const shapes = patternShapes[pattern];
  if (!shapes) return null;

  return (
    <svg
      aria-hidden="true"
      data-pattern={pattern}
      viewBox="0 0 96 128"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
      fill={color}
    >
      {shapes.map(({ type, ...attrs }, i) =>
        type === "polygon" ? (
          <polygon key={i} {...attrs} />
        ) : (
          <rect key={i} {...attrs} />
        ),
      )}
    </svg>
  );
};

export default KitPattern;

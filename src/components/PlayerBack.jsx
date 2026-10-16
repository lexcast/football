import { memo } from "react";
import KitPattern from "./KitPattern";
import { getBrand, getLogo } from "../lib/image";
import { alpha, mix, readable } from "../lib/color";
import { lastName } from "../lib/players";

const PlayerBack = ({ player, team, crest }) => {
  const isGK = player.position === "GK";
  // Goalkeepers wear a plain kit in the inverted colors.
  const [main, accent] = isGK
    ? [team.color2, team.color1]
    : [team.color1, team.color2];
  const pattern = isGK ? null : team.pattern;
  // Numbers keep the accent color, darkened/lightened when it would vanish on the shirt.
  const ink = readable(accent, main, pattern ? 3 : 4.5);

  return (
    <div
      className="relative flex size-full flex-col items-center select-none"
      style={{ backgroundColor: main, "--outline": main }}
    >
      {pattern ? (
        <KitPattern pattern={pattern} color={accent} />
      ) : (
        ["left-6", "left-8"].map((offset) => (
          <div
            key={offset}
            aria-hidden="true"
            className={`absolute inset-y-0 w-1 ${offset}`}
            style={{ backgroundColor: ink }}
          />
        ))
      )}

      {/* Fabric shading: light from the top, darker towards the hem. */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(180deg, rgb(255 255 255 / 0.12), transparent 35%, ${alpha(mix(main, "#000000", 0.5), 0.35)})`,
        }}
      />

      {/* Club crest on the nape. */}
      <img
        src={getLogo(crest.id)}
        alt={crest.title}
        loading="lazy"
        className={`relative mt-7 size-7 object-contain drop-shadow ${team.id === "retired" ? "grayscale" : ""}`}
      />

      <p
        className="shirt-print relative mt-5 max-w-[80%] truncate font-display text-xs tracking-[0.2em] uppercase"
        style={{ color: ink }}
      >
        {lastName(player.name)}
      </p>
      <p
        className="shirt-print relative mt-1 font-display text-7xl leading-none tracking-tighter"
        style={{ color: ink }}
      >
        {player.number}
      </p>

      {team.brand && (
        <div className="absolute bottom-5 drop-shadow-[0_0_1px_var(--outline)]">
          <div
            role="img"
            aria-label={team.brand}
            className="brand-mask h-5 w-10"
            style={{
              backgroundColor: ink,
              maskImage: `url("${getBrand(team.brand)}")`,
            }}
          />
        </div>
      )}
    </div>
  );
};

export default memo(PlayerBack);

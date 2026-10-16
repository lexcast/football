import { memo } from "react";
import PlayerPhoto from "./PlayerPhoto";
import { getLogo, getPlayer, getSignature } from "../lib/image";
import { alpha, mix, readable } from "../lib/color";
import { nameParts } from "../lib/players";

const Trophies = ({ count, label, className }) =>
  count > 0 && (
    <span
      title={`${count} × ${label}`}
      aria-label={`${count} ${label}`}
      className={className}
    >
      ★{count > 1 && <span className="ml-px">{count}</span>}
    </span>
  );

// Long surnames step down in size so they stay on one line.
const surnameSize = (surname) =>
  surname.length > 13
    ? "text-sm"
    : surname.length > 10
      ? "text-base"
      : "text-lg";

const holo = {
  gold: "opacity-15 group-hover:opacity-50",
  silver: "opacity-10 saturate-50 group-hover:opacity-30",
};

const PlayerFront = ({ player, team, crest, rarity }) => {
  const parts = nameParts(player.name);
  const surname = parts.at(-1);
  const firstNames = parts.slice(0, -1).join(" ");
  const accent = readable(team.color2, team.color1, 4.5);

  return (
    <div
      className="relative size-full transition-[background-color] duration-500 select-none"
      style={{
        backgroundColor: team.color1,
        backgroundImage: `radial-gradient(120% 90% at 50% 25%, transparent 40%, ${alpha(mix(team.color1, "#000000", 0.35), 0.9)})`,
      }}
    >
      <img
        src={getLogo(crest.id)}
        alt=""
        className="logo-watermark absolute top-8 -left-10 w-4/5 opacity-30"
      />
      <PlayerPhoto
        key={team.id}
        src={getPlayer(player.id, team.id)}
        alt={`${player.name.replace(/\|/g, " ")} (${team.title})`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/40 to-transparent"
      />

      <p
        className="relative pt-1 pl-3 font-bungee text-4xl font-black tracking-tighter text-shadow-sm"
        // Bungee Hairline is very thin: a stroke in the same color gives it body over photos.
        style={{ color: accent, WebkitTextStroke: "0.035em currentColor" }}
      >
        {player.number}
        <span className="text-base opacity-60">{player.position}</span>
      </p>

      {player.signature !== false && (
        <div className="absolute right-4 bottom-14 flex size-12 items-center justify-center">
          <img
            src={getSignature(player.id)}
            alt=""
            loading="lazy"
            className="signature-ink max-h-full max-w-full"
          />
        </div>
      )}

      <p
        className="absolute bottom-3 left-0 flex max-w-[85%] flex-col py-0.5 pr-5 pl-2 font-bungee leading-none font-semibold tracking-tighter [clip-path:polygon(0_0,100%_0,calc(100%-0.75rem)_100%,0_100%)]"
        style={{ backgroundColor: accent, color: team.color1 }}
      >
        {firstNames && (
          <span className="truncate text-[0.6rem]">{firstNames}</span>
        )}
        <span className={`truncate ${surnameSize(surname)}`}>{surname}</span>
      </p>

      <div className="absolute right-1.5 bottom-1 flex gap-1 text-[0.6rem] leading-none font-semibold">
        <Trophies
          count={player.championsLeagues}
          label="Champions Leagues"
          className="rounded-full bg-black/50 px-1.5 py-0.5 text-slate-200 backdrop-blur-sm"
        />
        <Trophies
          count={player.worldCups}
          label="World Cups"
          className="rounded-full bg-black/50 px-1.5 py-0.5 text-amber-300 backdrop-blur-sm"
        />
      </div>

      {holo[rarity] && (
        <div
          aria-hidden="true"
          className={`holo pointer-events-none absolute inset-0 ${holo[rarity]}`}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-lg border"
        style={{ borderColor: alpha(accent, 0.35) }}
      />
    </div>
  );
};

export default memo(PlayerFront);

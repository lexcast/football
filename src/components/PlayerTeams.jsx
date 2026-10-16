import { memo } from "react";
import tie from "../assets/tie.svg";
import { getLogo } from "../lib/image";
import { RETIRED } from "../lib/players";

const TeamButton = ({ id, title, src, selected, onSelect }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={selected}
    onClick={() => onSelect(id)}
    className={`block size-8 shrink-0 cursor-pointer overflow-hidden rounded-full p-1 transition ${
      selected
        ? "bg-white shadow ring-1 ring-orange-300"
        : "opacity-40 grayscale hover:opacity-100 hover:grayscale-0"
    }`}
  >
    <img src={src} alt="" loading="lazy" className="size-full object-contain" />
  </button>
);

const PlayerTeams = ({
  player,
  national,
  clubs,
  selectedTeam,
  setSelectedTeam,
}) => (
  <div
    role="group"
    aria-label={`${player.name.replace(/\|/g, " ")} teams`}
    className="scrollbar-hide flex h-full flex-col gap-0.5 overflow-y-auto py-0.5 pl-1.5"
  >
    <TeamButton
      id={national.id}
      title={national.title}
      src={getLogo(national.id)}
      selected={selectedTeam === national.id}
      onSelect={setSelectedTeam}
    />
    {player.clubs.map((id) => (
      <TeamButton
        key={id}
        id={id}
        title={clubs[id].title}
        src={getLogo(id)}
        selected={selectedTeam === id}
        onSelect={setSelectedTeam}
      />
    ))}
    {player.retired && (
      <TeamButton
        id={RETIRED}
        title="Retired"
        src={tie}
        selected={selectedTeam === RETIRED}
        onSelect={setSelectedTeam}
      />
    )}
  </div>
);

export default memo(PlayerTeams);

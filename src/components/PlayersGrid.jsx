import { memo } from "react";
import PlayerCard from "./PlayerCard";
import { resolveTeam } from "../lib/players";

const Corner = ({ className }) => (
  <div
    aria-hidden="true"
    className={`absolute size-10 rounded-full border-4 border-white/70 ${className}`}
  />
);

const PlayersGrid = ({
  players,
  clubs,
  team,
  preference,
  flipped,
  onReset,
}) => (
  <div className="pitch relative overflow-hidden rounded-3xl p-2 shadow-xl shadow-pitch-950/20 ring-1 ring-pitch-900/40 sm:p-3">
    <div className="relative min-h-80 overflow-hidden rounded-2xl border-4 border-white/70 px-4 py-8 sm:px-8">
      <Corner className="-top-5 -left-5" />
      <Corner className="-top-5 -right-5" />
      <Corner className="-bottom-5 -left-5" />
      <Corner className="-right-5 -bottom-5" />
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 size-56 -translate-1/2 rounded-full border-4 border-white/20"
      />

      {players.length > 0 ? (
        <div className="relative grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] justify-items-center gap-x-4 gap-y-8">
          {players.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              teamId={resolveTeam(player, preference, team)}
              clubs={clubs}
              flipped={flipped}
            />
          ))}
        </div>
      ) : (
        <div className="relative flex min-h-64 flex-col items-center justify-center gap-3 text-center text-white">
          <p className="font-display text-4xl sm:text-5xl">No players found</p>
          <p className="text-xl text-white/70">
            Change the filters to see other results
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-2 cursor-pointer rounded-full bg-white px-5 py-2 text-lg font-semibold text-pitch-800 uppercase shadow hover:bg-orange-50"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  </div>
);

export default memo(PlayersGrid);

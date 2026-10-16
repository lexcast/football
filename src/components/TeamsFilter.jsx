import { memo, useMemo } from "react";
import { getLogo } from "../lib/image";
import { groupTeams } from "../lib/players";

const TeamsFilter = ({ team, setTeam, clubs, flags }) => {
  const groups = useMemo(() => groupTeams(clubs), [clubs]);

  return (
    <nav
      aria-label="Teams"
      className="scrollbar-hide -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
    >
      {groups.map(([country, teams]) => {
        const label = country === "*national" ? "National teams" : country;

        return (
          <section
            key={country}
            aria-label={label}
            className="w-52 shrink-0 snap-start rounded-2xl bg-white/60 shadow-sm ring-1 ring-orange-200/70 backdrop-blur"
          >
            <h2
              title={label}
              className="border-b border-dashed border-orange-200 py-1 text-center text-xl"
            >
              {flags[country]}
            </h2>
            <div className="scrollbar-hide flex h-32 flex-wrap content-start justify-center gap-1 overflow-y-auto p-2">
              {teams.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.title}
                  aria-label={t.title}
                  aria-pressed={team === t.id}
                  onClick={() => setTeam(team === t.id ? null : t.id)}
                  className={`block size-12 shrink-0 cursor-pointer overflow-hidden rounded-full p-2 transition ${
                    team === t.id
                      ? "bg-white ring-2 ring-orange-500"
                      : "bg-orange-100 hover:scale-110 hover:bg-orange-200"
                  }`}
                >
                  <img
                    src={getLogo(t.id)}
                    alt=""
                    loading="lazy"
                    className="size-full object-contain"
                  />
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </nav>
  );
};

export default memo(TeamsFilter);

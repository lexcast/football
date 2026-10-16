import { memo } from "react";
import Chip, { ChipGroup } from "./Chip";
import { positions } from "../lib/players";

const PositionFilter = ({ position, setPosition }) => {
  const toggle = (value) => setPosition(position === value ? null : value);

  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(positions).map(([group, subs]) => (
        <ChipGroup key={group} label={group}>
          <Chip
            active={position === group}
            onClick={() => toggle(group)}
            className="font-display font-normal"
          >
            {group}
          </Chip>
          {subs.map((sub) => (
            <Chip
              key={sub}
              size="sm"
              active={position === sub}
              soft={position === group}
              onClick={() => toggle(sub)}
            >
              {sub}
            </Chip>
          ))}
        </ChipGroup>
      ))}
    </div>
  );
};

export default memo(PositionFilter);

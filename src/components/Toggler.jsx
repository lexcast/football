import { memo } from "react";
import Chip, { ChipGroup } from "./Chip";
import { preferences } from "../lib/players";

const labels = {
  NATIONAL: "National",
  FIRST: "First",
  LAST: "Last",
  NOW: "Now",
};

/** Which kit every card shows: follow the team filter (auto) or a fixed preference. */
const Toggler = ({ preference, setPreference }) => (
  <ChipGroup label="Kit">
    <Chip active={!preference} onClick={() => setPreference(null)}>
      Auto
    </Chip>
    {preferences.map((p) => (
      <Chip key={p} active={preference === p} onClick={() => setPreference(p)}>
        {labels[p]}
      </Chip>
    ))}
  </ChipGroup>
);

export default memo(Toggler);

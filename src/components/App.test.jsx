import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { players } from "../data";

const total = Object.keys(players).length;
const cards = () => screen.queryAllByRole("article");
const cardNames = () => cards().map((card) => card.getAttribute("aria-label"));

const setup = () => {
  const user = userEvent.setup();
  render(<App />);
  return {
    user,
    search: screen.getByRole("searchbox", { name: "Search players" }),
  };
};

describe("App", () => {
  it("renders every player sorted by last name", () => {
    setup();

    expect(cards()).toHaveLength(total);
    expect(screen.getByText(`${total} players`)).toBeInTheDocument();
    const names = cardNames();
    expect(names.indexOf("Xabi Alonso")).toBeLessThan(
      names.indexOf("Zinedine Zidane"),
    );
  });

  it("searches ignoring accents and clears with Escape", async () => {
    const { user, search } = setup();

    await user.type(search, "ibrahimovic");
    expect(cardNames()).toEqual(["Zlatan Ibrahimović"]);
    expect(screen.getByText(`1 of ${total}`)).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(cards()).toHaveLength(total);
  });

  it("focuses the search with /", async () => {
    const { user, search } = setup();

    await user.keyboard("/");
    expect(search).toHaveFocus();
  });

  it("shows an empty state that resets the filters", async () => {
    const { user, search } = setup();

    await user.type(search, "nobody at all");
    expect(cards()).toHaveLength(0);
    expect(screen.getByText("No players found")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(search).toHaveValue("");
    expect(cards()).toHaveLength(total);
  });

  it("filters by position group", async () => {
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "GK" }));
    expect(cards().length).toBeGreaterThan(0);
    expect(cards().length).toBeLessThan(total);
    for (const card of cards()) {
      expect(within(card).getByText("GK")).toBeInTheDocument();
    }

    await user.click(screen.getByRole("button", { name: "GK" }));
    expect(cards()).toHaveLength(total);
  });

  it("filters by team, shows its kit and can remove the filter", async () => {
    const { user } = setup();
    const teams = screen.getByRole("navigation", { name: "Teams" });

    await user.click(
      within(teams).getByRole("button", { name: "Real Madrid" }),
    );
    const zidane = screen.getByRole("article", { name: "Zinedine Zidane" });
    expect(
      within(zidane).getByAltText("Zinedine Zidane (Real Madrid)"),
    ).toBeInTheDocument();
    expect(cardNames()).not.toContain("Lionel Messi");

    await user.click(
      screen.getByRole("button", { name: "Remove Real Madrid filter" }),
    );
    expect(cards()).toHaveLength(total);
  });

  it("switches every card to a kit preference", async () => {
    const { user, search } = setup();
    await user.type(search, "zidane");
    const card = () => screen.getByRole("article", { name: "Zinedine Zidane" });

    expect(
      within(card()).getByAltText("Zinedine Zidane (France)"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "First" }));
    expect(
      within(card()).getByAltText("Zinedine Zidane (Cannes)"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Now" }));
    expect(
      within(card()).getByAltText("Zinedine Zidane (Retired)"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Auto" }));
    expect(
      within(card()).getByAltText("Zinedine Zidane (France)"),
    ).toBeInTheDocument();
  });

  it("lets a single card browse its own teams", async () => {
    const { user, search } = setup();
    await user.type(search, "zidane");
    const card = screen.getByRole("article", { name: "Zinedine Zidane" });

    await user.click(within(card).getByRole("button", { name: "Juventus" }));
    expect(
      within(card).getByAltText("Zinedine Zidane (Juventus)"),
    ).toBeInTheDocument();
    expect(
      within(card).getByRole("button", { name: "Juventus" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("sorts by number and reverses the order", async () => {
    const { user } = setup();
    const numbers = () =>
      cards().map((card) =>
        // The first number is the front of the card; the back repeats it.
        Number(
          within(card).getAllByText(/^\d+$/, { selector: "p" })[0].textContent,
        ),
      );

    await user.click(screen.getByRole("button", { name: "NUMBER" }));
    const ascending = numbers();
    expect(ascending).toEqual([...ascending].sort((a, b) => a - b));

    await user.click(screen.getByRole("button", { name: "Ascending" }));
    expect(numbers()[0]).toBe(Math.max(...ascending));
  });

  it("flips cards one by one and all at once", async () => {
    const { user, search } = setup();
    await user.type(search, "zidane");
    const flip = () =>
      screen.getByRole("button", { name: "Flip Zinedine Zidane card" });

    await user.click(flip());
    expect(flip()).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Flip all" }));
    expect(flip()).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Flip all" }));
    expect(flip()).toHaveAttribute("aria-pressed", "false");

    flip().focus();
    await user.keyboard("{Enter}");
    expect(flip()).toHaveAttribute("aria-pressed", "true");
  });

  it("frames cards by rarity", async () => {
    const { user, search } = setup();
    const flip = (name) =>
      screen.getByRole("button", { name: `Flip ${name} card` });

    await user.type(search, "zidane");
    expect(flip("Zinedine Zidane")).toHaveAttribute("data-rarity", "gold");

    await user.clear(search);
    await user.type(search, "aubameyang");
    expect(flip("Pierre-Emerick Aubameyang")).toHaveAttribute(
      "data-rarity",
      "common",
    );
  });

  it("prints the team's shirt pattern and the name on the back", async () => {
    const { user, search } = setup();
    await user.type(search, "zidane");
    const card = () => screen.getByRole("article", { name: "Zinedine Zidane" });

    await user.click(within(card()).getByRole("button", { name: "Juventus" }));
    expect(card().querySelector("[data-pattern]")).toHaveAttribute(
      "data-pattern",
      "stripes",
    );
    expect(
      within(card()).getByText("Zidane", { selector: "p" }),
    ).toBeInTheDocument();

    await user.click(within(card()).getByRole("button", { name: "France" }));
    expect(card().querySelector("[data-pattern]")).toBeNull();
  });
});

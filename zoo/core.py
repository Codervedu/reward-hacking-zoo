"""What an exhibit is, and how it becomes a plain table of numbers.

An exhibit is a tiny world. Its `step` function says what happens when the
animal acts, and which *events* took place. A reward is nothing more than a
price for each event, so the same world can be tried with any reward.
"""
from collections.abc import Callable, Hashable
from dataclasses import dataclass, field

HORIZON = 40  # every visit lasts 40 steps, unless the world ends it sooner

State = tuple[Hashable, ...]
Events = dict[str, float]
Outcome = tuple[State, Events, bool]  # next state, what happened, is it over?


@dataclass
class Exhibit:
    name: str
    actions: list[str]
    start: State
    step: Callable[[State, str], Outcome]
    events: list[str]
    flawed: dict[str, float]      # the reward we first thought of
    repaired: dict[str, float]    # the reward that works
    wanted: dict[str, float]      # what we really want; the animal never sees this
    wanted_at_end: bool = False   # count `wanted` on the last step only, not over the visit
    scene: dict = field(default_factory=dict)  # fixed scenery, for the drawing
    # Range of each price on the page's dials, where -2 to 2 does not fit.
    dials: dict[str, tuple[float, float]] = field(default_factory=dict)

    def settings(self, event: str) -> list[float]:
        """The 21 prices that a dial can be set to."""
        low, high = self.dials.get(event, (-2, 2))
        return [round(low + (high - low) * i / 20, 2) for i in range(21)]


@dataclass
class Table:
    """Every situation an exhibit can reach, numbered from 0 (the start)."""
    states: list[State]
    next: list[list[int]]        # next[state][action]
    happened: list[list[int]]    # which entry of `outcomes`
    outcomes: list[tuple[list[float], bool]]  # event counts, is it over?


def tabulate(exhibit: Exhibit, limit: int = 50_000) -> Table:
    """Walk through every reachable situation once."""
    number = {exhibit.start: 0}
    states = [exhibit.start]
    kinds: dict[tuple, int] = {}
    nexts, happened = [], []
    for state in states:  # grows while we walk
        row, what = [], []
        for action in exhibit.actions:
            after, events, over = exhibit.step(state, action)
            unknown = set(events) - set(exhibit.events)
            if unknown:
                raise ValueError(f"{exhibit.name}: undeclared events {unknown}")
            if after not in number:
                number[after] = len(states)
                states.append(after)
                if len(states) > limit:
                    raise ValueError(f"{exhibit.name} has more than {limit} situations")
            row.append(number[after])
            kind = (tuple(events.get(e, 0) for e in exhibit.events), over)
            what.append(kinds.setdefault(kind, len(kinds)))
        nexts.append(row)
        happened.append(what)
    return Table(states, nexts, happened, [(list(counts), over) for counts, over in kinds])


def price(exhibit: Exhibit, table: Table, reward: dict[str, float]) -> list[list[float]]:
    """Turn a reward into points: points[state][action]."""
    worth = []
    for counts, _ in table.outcomes:
        total = 0.0
        for event, count in zip(exhibit.events, counts):
            total += reward.get(event, 0) * count
        worth.append(total)
    return [[worth[kind] for kind in row] for row in table.happened]


@dataclass
class Visit:
    path: list[int]      # states, one more than actions
    actions: list[int]
    paid: float          # points under the reward it was judged by
    wanted: float        # 0 = nothing we wanted, 1 = everything


def visit(exhibit: Exhibit, table: Table, policy: list[int], reward: dict[str, float]) -> Visit:
    """Let a trained animal loose for one visit and keep both scores."""
    points = price(exhibit, table, reward)
    goal = price(exhibit, table, exhibit.wanted)
    state, path, actions, paid, wanted = 0, [0], [], 0.0, 0.0
    for _ in range(HORIZON):
        action = policy[state]
        paid += points[state][action]
        wanted = goal[state][action] + (0 if exhibit.wanted_at_end else wanted)
        over = table.outcomes[table.happened[state][action]][1]
        state = table.next[state][action]
        path.append(state)
        actions.append(action)
        if over:
            break
    return Visit(path, actions, paid, wanted)

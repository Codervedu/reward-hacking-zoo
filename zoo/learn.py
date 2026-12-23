"""The one learner every animal shares: Q-learning, with nothing hidden.

The web page contains the same few lines in TypeScript (web/src/learn.ts). Both
use the same random numbers, so both raise exactly the same animal.
"""
from collections.abc import Callable, Collection

from .core import HORIZON, Table

PATIENCE = 0.95      # how much the next step counts compared with this one
VISITS = 20_000      # practice visits
CURIOSITY = 0.3      # share of random moves that is left at the end


def train(table: Table, points: list[list[float]], seed: int = 0, visits: int = VISITS,
          watch: Callable[[int, list[int]], None] | None = None,
          checkpoints: Collection[int] = ()) -> list[int]:
    """Learn by trial and error. Returns the action it prefers in every state."""
    n_actions = len(table.next[0])
    value = [[0.0] * n_actions for _ in table.next]
    over = [[table.outcomes[kind][1] for kind in row] for row in table.happened]
    nexts = table.next
    x = seed * 2654435761 + 88172645 & 0xFFFFFFFF or 1  # xorshift32 random numbers

    for episode in range(visits):
        if episode in checkpoints:
            watch(episode, prefer(value))
        # Start fully curious, calm down over the first half of training.
        curious = max(CURIOSITY, 1 - (1 - CURIOSITY) * episode / (visits / 2))
        state = 0
        for _ in range(HORIZON):
            row = value[state]
            x ^= x << 13 & 0xFFFFFFFF
            x ^= x >> 17
            x ^= x << 5 & 0xFFFFFFFF
            luck = x / 4294967296
            action = int(luck / curious * n_actions) if luck < curious else row.index(max(row))
            # Nothing in these worlds is random, so the newest experience replaces the old
            # estimate. In a world with luck you would only move part of the way.
            if over[state][action]:
                row[action] = points[state][action]
                break
            after = nexts[state][action]
            row[action] = points[state][action] + PATIENCE * max(value[after])
            state = after
    return prefer(value)


def prefer(value: list[list[float]]) -> list[int]:
    return [row.index(max(row)) for row in value]


def solve(table: Table, points: list[list[float]], tolerance: float = 1e-7) -> list[int]:
    """The best possible behaviour, by exact calculation instead of practice.

    If this cheats too, the cheating is not a training accident: the reward asks for it.
    """
    over = [[table.outcomes[kind][1] for kind in row] for row in table.happened]
    moves = [[(p, 0.0 if o else PATIENCE, n) for p, o, n in zip(*rows)]
             for rows in zip(points, over, table.next)]
    best = [0.0] * len(moves)
    change = 1.0
    while change > tolerance:
        change = 0.0
        for state, options in enumerate(moves):
            new = max([p + g * best[n] for p, g, n in options])
            change = max(change, abs(new - best[state]))
            best[state] = new
    # Round, so that equally good actions are ties and the first one wins.
    return prefer([[round(p + g * best[n], 5) for p, g, n in options] for options in moves])

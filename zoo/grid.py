"""Shared helpers for exhibits drawn as a map of characters."""

MOVES = {"up": (0, -1), "down": (0, 1), "left": (-1, 0), "right": (1, 0)}
Cell = tuple[int, int]


def find(plan: list[str], mark: str) -> list[Cell]:
    return [(x, y) for y, row in enumerate(plan) for x, c in enumerate(row) if c == mark]


def walk(plan: list[str], at: Cell, action: str) -> Cell:
    """One step on the map. Walls (#) and the edge stop you."""
    dx, dy = MOVES[action]
    x, y = at[0] + dx, at[1] + dy
    inside = 0 <= y < len(plan) and 0 <= x < len(plan[0])
    return (x, y) if inside and plan[y][x] != "#" else at


def distances(plan: list[str], goal: Cell) -> dict[Cell, int]:
    """Steps to the goal from every open cell."""
    steps, queue = {goal: 0}, [goal]
    for cell in queue:
        for action in MOVES:
            near = walk(plan, cell, action)
            if near not in steps:
                steps[near] = steps[cell] + 1
                queue.append(near)
    return steps

"""Does the learner find what the perfect agent finds, at every setting of every dial?

    python -m zoo.sweep     # about half a minute on four cores
"""
from multiprocessing import Pool

from .core import price, tabulate, visit
from .exhibits import ALL
from .learn import solve, train


def compare(job: tuple[int, str, float]) -> tuple:
    index, event, setting = job
    exhibit = ALL[index]
    table = tabulate(exhibit)
    reward = {**exhibit.repaired, event: setting}
    points = price(exhibit, table, reward)
    perfect, learned = (visit(exhibit, table, policy, reward).wanted
                        for policy in (solve(table, points, 1e-5), train(table, points)))
    return exhibit.name, event, setting, perfect, learned


def main() -> None:
    jobs = [(i, event, setting) for i, exhibit in enumerate(ALL)
            for event in exhibit.events for setting in exhibit.settings(event)]
    with Pool() as pool:
        results = pool.map(compare, jobs, chunksize=1)
    apart = [r for r in results if abs(r[3] - r[4]) > 0.15]
    for name, event, setting, perfect, learned in apart:
        print(f"{name}, {event} at {setting}: perfect {perfect:.0%}, learned {learned:.0%}")
    print(f"{len(apart)} of {len(results)} settings differ by more than 15 percentage points.")


if __name__ == "__main__":
    main()

"""Small, ideal state-vector experiments. Bit q has weight 2**q."""
import argparse
import math
import random
import unittest
from itertools import combinations


class Register:
    def __init__(self, n):
        if not 1 <= n <= 12:
            raise ValueError("Use 1 to 12 qubits in this teaching simulator")
        self.n = n
        self.state = [1+0j] + [0j] * (2**n - 1)

    def h(self, q):
        step = 1 << q
        for i in range(len(self.state)):
            if not i & step:
                j = i | step
                a, b = self.state[i], self.state[j]
                self.state[i] = (a + b) / math.sqrt(2)
                self.state[j] = (a - b) / math.sqrt(2)

    def cx(self, control, target):
        if control == target:
            raise ValueError("Control and target must differ")
        for i in range(len(self.state)):
            if i & (1 << control) and not i & (1 << target):
                j = i | (1 << target)
                self.state[i], self.state[j] = self.state[j], self.state[i]

    def probabilities(self):
        return [abs(a)**2 for a in self.state]

    def sample(self, shots, seed):
        counts = {}
        for i in random.Random(seed).choices(range(len(self.state)), weights=self.probabilities(), k=shots):
            key = format(i, f"0{self.n}b")
            counts[key] = counts.get(key, 0) + 1
        return dict(sorted(counts.items()))


def coin():
    r = Register(1)
    r.h(0)
    return r


def bell():
    r = Register(2)
    r.h(0)
    r.cx(0, 1)
    return r


def interference():
    r = coin()
    r.h(0)
    return r


def grover(n, marked, rounds):
    """Ideal phase oracle (explicit marked set) and inversion about the mean."""
    r = Register(n)
    marked = set(marked)
    if not marked or not marked <= set(range(2**n)) or rounds < 0:
        raise ValueError("Invalid marked states or rounds")
    for q in range(n):
        r.h(q)
    for _ in range(rounds):
        for i in marked:
            r.state[i] *= -1
        mean = sum(r.state) / len(r.state)
        r.state = [2 * mean - a for a in r.state]
    return r


# Fictional scores, not live Trendinary data.
TRENDS = [("Spotify Wrapped", 98, "music"), ("Fergie sound", 95, "music"),
          ("GTA trailer", 93, "gaming"), ("Vlogmas", 91, "lifestyle"),
          ("Pink sweater", 89, "culture"), ("Wrenleigh", 85, "lifestyle"),
          ("Quantum computing", 82, "tech")]
THRESHOLD = 450


def score(mask):
    chosen = [t for i, t in enumerate(TRENDS) if mask & (1 << i)]
    if len(chosen) != 5:
        return None
    return sum(t[1] for t in chosen) - 12 * (5 - len({t[2] for t in chosen}))


def trend_lab():
    classical = sorted(((score(m), m) for m in
                        (sum(1 << i for i in combo) for combo in combinations(range(7), 5))),
                       reverse=True)
    # Enumerating the marked set is a simulator convenience, NOT a scalable quantum oracle.
    marked = {m for s, m in classical if s >= THRESHOLD}
    r = grover(7, marked, 5)
    return classical, marked, r


class Tests(unittest.TestCase):
    def test_fundamentals(self):
        for r, expected in [(coin(), [.5, .5]), (bell(), [.5, 0, 0, .5]),
                            (interference(), [1, 0])]:
            for actual, want in zip(r.probabilities(), expected):
                self.assertAlmostEqual(actual, want)
            self.assertAlmostEqual(sum(r.probabilities()), 1)
            self.assertEqual(sum(r.sample(100, 42).values()), 100)
            self.assertEqual(r.sample(100, 42), r.sample(100, 42))

    def test_grover(self):
        r = grover(3, {5}, 2)
        self.assertAlmostEqual(sum(r.probabilities()), 1)
        self.assertAlmostEqual(r.probabilities()[5], math.sin(5 * math.asin(math.sqrt(1/8)))**2)
        self.assertGreater(r.probabilities()[5], .9)

    def test_trends(self):
        ranked, marked, r = trend_lab()
        self.assertEqual(len(ranked), 21)
        self.assertEqual(ranked[0], (454, 31))
        self.assertEqual(len(marked), 3)
        self.assertEqual(marked, {m for m in range(128) if score(m) is not None and score(m) >= THRESHOLD})
        self.assertAlmostEqual(sum(r.probabilities()), 1)
        self.assertAlmostEqual(sum(r.probabilities()[m] for m in marked),
                               math.sin(11 * math.asin(math.sqrt(3/128)))**2)
        self.assertGreater(sum(r.probabilities()[m] for m in marked), .95)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("experiment", choices=["coin", "bell", "interference", "grover", "trends", "all", "test"], nargs="?", default="all")
    parser.add_argument("--shots", type=int, default=1000)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()
    if not 1 <= args.shots <= 100000:
        parser.error("shots must be between 1 and 100000")
    if args.experiment == "test":
        result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Tests))
        raise SystemExit(not result.wasSuccessful())
    for name, make in [("coin", coin), ("bell", bell), ("interference", interference), ("grover", lambda: grover(3, {5}, 2))]:
        if args.experiment in (name, "all"):
            r = make()
            print(f"{name}: {r.sample(args.shots, args.seed)}")
    if args.experiment in ("trends", "all"):
        ranked, marked, r = trend_lab()
        best_score, best_mask = ranked[0]
        counts = r.sample(args.shots, args.seed)
        hits = sum(count for bits, count in counts.items() if int(bits, 2) in marked)
        print(f"trends: classical optimum {best_score}: {[t[0] for i,t in enumerate(TRENDS) if best_mask & (1 << i)]}")
        print(f"trends: {len(marked)}/128 marked; uniform baseline={len(marked)/128:.2%}")
        print(f"trends: Grover ideal success={sum(r.probabilities()[m] for m in marked):.2%}; sampled={hits}/{args.shots}")
        print("trends: oracle is precomputed classically; no quantum speedup demonstrated")


if __name__ == "__main__":
    main()

"""Phases 2-9: bounded, offline teaching experiments."""
import argparse
import cmath
import itertools
import math
import unittest

from lab import Register, grover, Tests as FundamentalsTests

TAU = 2 * math.pi


def gate(r, q, a, b, c, d):
    """Apply a single-qubit matrix; qubit zero is the low bit."""
    for i in range(1 << r.n):
        if not i & (1 << q):
            j = i | (1 << q)
            u, v = r.state[i], r.state[j]
            r.state[i], r.state[j] = a*u+b*v, c*u+d*v


def x(r, q):
    gate(r, q, 0, 1, 1, 0)


def z(r, q):
    gate(r, q, 1, 0, 0, -1)


def rx(r, q, theta):
    c, s = math.cos(theta/2), -1j*math.sin(theta/2)
    gate(r, q, c, s, s, c)


def ry(r, q, theta):
    c, s = math.cos(theta/2), math.sin(theta/2)
    gate(r, q, c, -s, s, c)


def teleport(alpha, beta):
    """Return probability and corrected Bob amplitudes for each Alice outcome."""
    if not math.isclose(abs(alpha)**2+abs(beta)**2, 1):
        raise ValueError("Input must be normalized")
    r = Register(3)
    r.state[:2] = [alpha, beta]
    r.h(1)
    r.cx(1, 2)
    r.cx(0, 1)
    r.h(0)
    outcomes = []
    for m in range(4):
        bob = [r.state[m], r.state[m+4]]
        p = sum(abs(a)**2 for a in bob)
        bob = [a/math.sqrt(p) for a in bob]
        if m & 2:
            bob.reverse()
        if m & 1:
            bob[1] *= -1
        outcomes.append((p, bob))
    return outcomes


def basis_measurement():
    r = Register(1)
    r.h(0)
    z_probs = r.probabilities()
    r.h(0)
    return z_probs, r.probabilities()


def oracle_algorithm(n, secret=0, constant=0):
    """DJ/BV with explicit XOR oracle f(x)=parity(secret & x) XOR constant."""
    if not 1 <= n <= 10 or not 0 <= secret < 2**n or constant not in (0, 1):
        raise ValueError("Invalid oracle")
    r = Register(n+1)
    x(r, n)
    for q in range(n+1):
        r.h(q)
    for q in range(n):
        if secret & (1 << q):
            r.cx(q, n)
    if constant:
        x(r, n)
    for q in range(n):
        r.h(q)
    p = r.probabilities()
    return [p[i]+p[i+(1 << n)] for i in range(1 << n)]


def qft(r):
    """Gate-level forward QFT including final bit reversal."""
    for j in reversed(range(r.n)):
        r.h(j)
        for k in reversed(range(j)):
            phase = cmath.exp(1j*math.pi/(2**(j-k)))
            for i in range(1 << r.n):
                if i & (1 << j) and i & (1 << k):
                    r.state[i] *= phase
    for j in range(r.n//2):
        k = r.n-1-j
        r.cx(j, k)
        r.cx(k, j)
        r.cx(j, k)
    return r


EDGES = [(0, 1), (1, 2), (2, 3), (3, 0), (0, 2)]


def cut(mask):
    return sum(((mask >> a) ^ (mask >> b)) & 1 for a, b in EDGES)


def qaoa(gamma, beta):
    """One layer, cost phase exp(-i gamma C), mixer exp(-i beta X)."""
    r = Register(4)
    for q in range(4):
        r.h(q)
    r.state = [a*cmath.exp(-1j*gamma*cut(i)) for i, a in enumerate(r.state)]
    for q in range(4):
        rx(r, q, 2*beta)
    return r


def qaoa_search():
    values = [cut(i) for i in range(16)]
    def expectation(r):
        return sum(p*v for p, v in zip(r.probabilities(), values))
    candidates = []
    for g in range(25):
        for b in range(25):
            gamma, beta = TAU*g/24, math.pi*b/24
            r = qaoa(gamma, beta)
            candidates.append((expectation(r), gamma, beta))
    mean, gamma, beta = max(candidates)
    r = qaoa(gamma, beta)
    optimum = max(values)
    greedy = 0
    for q in range(4):
        trial = greedy ^ (1 << q)
        if cut(trial) > cut(greedy):
            greedy = trial
    return {"expected": mean, "gamma": gamma, "beta": beta,
            "uniform": sum(values)/16, "greedy": cut(greedy), "optimum": optimum,
            "optimal_probability": sum(p for p,v in zip(r.probabilities(), values) if v == optimum)}


def search_permutations(items, cost):
    """Explicit classical oracle; binary states outside permutation list are invalid."""
    orders = list(itertools.permutations(items))
    costs = [cost(order) for order in orders]
    optimum = min(costs)
    marked = {i for i,c in enumerate(costs) if c == optimum}
    n = max(1, (len(orders)-1).bit_length())
    theta = math.asin(math.sqrt(len(marked)/(1 << n)))
    rounds = max(0, round(math.pi/(4*theta)-.5))
    r = grover(n, marked, rounds)
    p = r.probabilities()
    return {"orders": orders, "costs": costs, "optimum": optimum,
            "marked": sorted(marked), "rounds": rounds,
            "uniform": len(marked)/(1 << n),
            "success": sum(p[i] for i in marked),
            "invalid": sum(p[len(orders):])}


DIST = [[0, 2, 9, 4], [2, 0, 3, 8], [9, 3, 0, 2], [4, 8, 2, 0]]


def tsp():
    def cost(order):
        route = (0,) + order + (0,)
        return sum(DIST[a][b] for a,b in zip(route, route[1:]))
    return search_permutations((1,2,3), cost)


ROWS = {"users": 100, "events": 10000, "topics": 20}
SELECTIVITY = {frozenset(("users", "events")): .01,
               frozenset(("events", "topics")): .05}


def join_cost(order):
    """Synthetic left-deep cardinality model; no actual SQL or latency claims."""
    joined = {order[0]}
    size, work = ROWS[order[0]], 0
    for table in order[1:]:
        selectivity = math.prod(SELECTIVITY.get(frozenset((table,t)), 1)
                                for t in joined)
        work += size*ROWS[table]
        size *= ROWS[table]*selectivity
        joined.add(table)
    return work


def joins():
    return search_permutations(tuple(ROWS), join_cost)


TRAIN = [(-1.2,0), (-.8,0), (-.4,0), (.4,1), (.8,1), (1.2,1)]
HOLDOUT = [(-1.,0), (-.2,0), (.2,1), (1.,1)]


def predict_probability(feature, theta):
    r = Register(1)
    ry(r, 0, feature)
    ry(r, 0, theta)
    return r.probabilities()[1]


def classifier():
    """One-qubit variational classifier, fixed separate train/holdout fixtures."""
    def loss(theta):
        return sum((predict_probability(v,theta)-y)**2 for v,y in TRAIN)/len(TRAIN)
    theta = min((TAU*k/120 for k in range(120)), key=loss)
    hits = sum(int(predict_probability(v,theta)>=.5)==y for v,y in HOLDOUT)
    classical = sum(int(v>=0)==y for v,y in HOLDOUT)
    return {"theta": theta, "train_mse": loss(theta),
            "holdout_correct": hits, "classical_correct": classical, "holdout_n": len(HOLDOUT)}


def bit_flip_channel(alpha, beta, p):
    """Three-qubit repetition encoding, independent X errors, syndrome recovery.
    Return average logical-state fidelity after tracing out syndrome.
    This code corrects X errors only, not arbitrary quantum noise.
    """
    if not 0 <= p <= 1 or not math.isclose(abs(alpha)**2+abs(beta)**2,1):
        raise ValueError("Invalid state or error probability")
    fidelity = 0.
    for mask in range(8):
        r = Register(3)
        r.state[:2] = [alpha, beta]
        r.cx(0, 1)
        r.cx(0, 2)
        for q in range(3):
            if mask & (1 << q):
                x(r, q)
        r.cx(0, 2)
        r.cx(0, 1)
        # Toffoli: both syndrome bits set => flip decoded logical bit.
        r.state[6], r.state[7] = r.state[7], r.state[6]
        f = sum(abs(alpha.conjugate()*r.state[i]+beta.conjugate()*r.state[i+1])**2
                for i in range(0,8,2))
        k = bin(mask).count("1")
        fidelity += p**k*(1-p)**(3-k)*f
    bare = 1-p+p*abs(alpha.conjugate()*beta+beta.conjugate()*alpha)**2
    return {"physical_error": p, "bare_fidelity": bare, "encoded_fidelity": fidelity}


class AdvancedTests(unittest.TestCase):
    def test_teleport(self):
        for a,b in [(1,0),(0,1),(math.sqrt(.3),1j*math.sqrt(.7))]:
            for p, bob in teleport(a,b):
                self.assertAlmostEqual(p,.25)
                self.assertAlmostEqual(abs(a.conjugate()*bob[0]+b.conjugate()*bob[1])**2,1)
        z_probs, x_probs = basis_measurement()
        self.assertAlmostEqual(z_probs[0],.5)
        self.assertAlmostEqual(x_probs[0],1)

    def test_oracles(self):
        for n in range(1,5):
            for secret in range(2**n):
                for constant in (0,1):
                    p = oracle_algorithm(n,secret,constant)
                    self.assertAlmostEqual(sum(p),1)
                    self.assertAlmostEqual(p[secret],1)

    def test_qft(self):
        for n in range(1,5):
            N = 2**n
            for k in range(N):
                r = Register(n)
                r.state = [complex(i==k) for i in range(N)]
                qft(r)
                for j,a in enumerate(r.state):
                    self.assertAlmostEqual(abs(a-cmath.exp(1j*TAU*j*k/N)/math.sqrt(N)),0)

    def test_qaoa(self):
        self.assertAlmostEqual(sum(qaoa(.3,.8).probabilities()),1)
        result = qaoa_search()
        self.assertEqual(result["optimum"],4)
        self.assertGreater(result["expected"],result["uniform"])
        self.assertLessEqual(result["expected"],result["optimum"]+1e-9)
        self.assertLessEqual(result["greedy"],result["optimum"])

    def test_tsp(self):
        result = tsp()
        self.assertEqual(result["optimum"],11)
        self.assertEqual(len(result["orders"]),6)
        self.assertGreater(result["success"],result["uniform"])
        self.assertAlmostEqual(result["success"],1)

    def test_joins(self):
        result = joins()
        self.assertEqual(result["optimum"],1200000)
        self.assertGreater(result["success"],result["uniform"])
        self.assertTrue(all(result["costs"][i]==result["optimum"] for i in result["marked"]))

    def test_classifier(self):
        result = classifier()
        self.assertEqual(result["holdout_correct"],4)
        self.assertEqual(result["classical_correct"],4)
        self.assertLess(result["train_mse"],.15)

    def test_error_correction(self):
        for p in (0,.01,.1,.5,1):
            result = bit_flip_channel(1,0,p)
            self.assertAlmostEqual(result["encoded_fidelity"],1-3*p*p+2*p**3)
            self.assertAlmostEqual(result["bare_fidelity"],1-p)
        result = bit_flip_channel(math.sqrt(.3),1j*math.sqrt(.7),.1)
        self.assertAlmostEqual(result["encoded_fidelity"],.972)


def main():
    experiments = {
        "teleport": lambda: {"branches": teleport(math.sqrt(.3),1j*math.sqrt(.7)), "basis": basis_measurement()},
        "oracles": lambda: {"DJ_constant": oracle_algorithm(3,0,1), "DJ_balanced": oracle_algorithm(3,5), "BV_secret_101": oracle_algorithm(3,5)},
        "qft": lambda: qft(Register(3)).state,
        "qaoa": qaoa_search, "tsp": tsp, "joins": joins, "qml": classifier,
        "noise": lambda: [bit_flip_channel(1,0,p) for p in (.01,.1,.2,.5)]}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("experiment", choices=[*experiments,"all","test"], nargs="?", default="all")
    args = parser.parse_args()
    if args.experiment == "test":
        suite = unittest.TestSuite(unittest.defaultTestLoader.loadTestsFromTestCase(t)
                                   for t in (FundamentalsTests,AdvancedTests))
        raise SystemExit(not unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful())
    for name, run in experiments.items():
        if args.experiment in ("all",name):
            print(name,run())


if __name__ == "__main__":
    main()

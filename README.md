# Quantum Playground

A hands-on quantum computing laboratory. The first five experiments use a tiny ideal state-vector simulator written in Python's standard library: no account, network, dependencies or paid hardware.

## Run

Python 3.8+.

```sh
python3 lab.py test
python3 lab.py all
python3 lab.py coin --shots 1000 --seed 42
python3 lab.py bell
python3 lab.py interference
python3 lab.py grover
python3 lab.py trends
```

## Experiments

| Command | Circuit / method | Expected result |
|---|---|---|
| coin | H on qubit 0 | Equal probabilities for 0 and 1 |
| bell | H(0), CX(0,1) | Equal probabilities for 00 and 11; no 01 or 10 |
| interference | H twice | Always 0 in the ideal simulator |
| grover | 3 qubits, mark 101, two iterations | About 94.53% probability of 101 (uniform baseline 12.5%) |
| trends | 7 qubits, 3 marked states, five iterations | About 98.57% chance of a qualifying combination (uniform baseline 2.34%) |

Try changing the seed, shot count and Grover round count. Compare exact probabilities with sampled frequencies. Qubit 0 is the least significant bit (rightmost in printed bit strings). A shot is one sample from the final ideal distribution, not a hardware job.

## Trendinary case study

Seven fictional trends, exactly five selections; score = sum of popularity minus 12 per redundant category. Classical enumeration of the 21 feasible combinations finds an optimum of 454. Three of the 128 possible bit masks satisfy the fixed threshold of 450. The ideal Grover simulation amplifies those three states, not necessarily the optimum. The uniform baseline samples all 128 masks; it is not a competitive classical optimizer. The oracle is precomputed by classical enumeration and the simulator uses direct amplitude operations, not a hardware-ready gate decomposition. This does not demonstrate a quantum speedup or predict live Trendinary performance.

## Boundaries

The simulator is capped at 12 qubits and the CLI at 100,000 shots. It models no noise, device constraints or hardware costs. The seeded samples are reproducible within a Python runtime; regression tests check probabilities rather than exact shot histograms. Bell computational-basis correlations alone do not experimentally certify entanglement; the simulated state preparation is the Bell circuit.

## Next experiments

- Quantum teleportation and basis measurements
- Deutsch–Jozsa and Bernstein–Vazirani
- Real SDK circuit implementations and gate-count comparisons
- QAOA against exact and heuristic classical optimization
- Optional real quantum hardware only after access and cost review

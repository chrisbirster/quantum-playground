# Quantum Playground

A hands-on quantum computing laboratory. The first five experiments use a tiny ideal state-vector simulator written in Python's standard library: no account, network, dependencies or paid hardware.

## Learn from zero — free web course

The companion course in `docs/` teaches 14 prerequisite lessons before the ten existing Python labs. Includes concept checks, glossary, searchable navigation, browser-local progress and interactive ideal simulations. No login, server, API keys or hardware needed.

Expected Pages URL: https://chrisbirster.github.io/quantum-playground/ (requires Pages publishing to be enabled).

Preview locally:

```sh
python3 -m http.server 8000 --directory docs
# Open http://localhost:8000
node --test docs/course.test.js
```

For free GitHub Pages hosting, open repository Settings → Pages, select GitHub Actions as the source, then run the Pages workflow. Alternatively select Deploy from a branch, main, /docs, instead of the Actions workflow. Do not configure both modes.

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

## Complete ten-phase curriculum

All commands run from the repository root with Python 3.8+ (standard library only unless explicitly using a hardware SDK).

| Phase | Run | Expected learning outcome |
|---|---|---|
| 1 | `python3 lab.py all` | Superposition, Bell state, interference, Grover and Trendinary |
| 2 | `python3 advanced.py teleport` | Alice's four measurement outcomes and Bob's corrected arbitrary complex state; X vs Z basis |
| 3 | `python3 advanced.py oracles` | Constant/balanced Deutsch–Jozsa parity examples and Bernstein–Vazirani secret 101 |
| 4 | `python3 advanced.py qft` | Positive-sign quantum Fourier transform with controlled phase gates and bit reversal |
| 5 | `python3 advanced.py qaoa` | One-layer MaxCut QAOA with grid-searched parameters, uniform, greedy and exact baselines |
| 6 | `python3 advanced.py tsp` | Four-city TSP, six enumerated tours, exact minimum cost 11 |
| 7 | `python3 advanced.py joins` | Synthetic three-table join ordering, optimum estimated work 600000 |
| 8 | `python3 advanced.py qml` | One-qubit variational binary classifier, separate toy training and holdout sets, classical threshold baseline |
| 9 | `python3 advanced.py noise` | Three-qubit repetition code for independent bit flips; compare logical and unencoded fidelity |
| 10 | `python3 hardware.py` | Offline OpenQASM Bell circuit preview and explicit opt-in IBM hardware submission |

### Reproduce all offline work

```sh
python3 lab.py all
python3 advanced.py all
python3 hardware.py
python3 -m unittest -v lab.Tests advanced.AdvancedTests hardware.HardwareTests
```

### How to interpret results

- Teleportation enumerates measurement branches, normalizes Bob's conditional amplitudes and applies the two classical corrections. It does not send information faster than light.
- The Deutsch–Jozsa example uses a restricted family of affine parity functions, not every balanced oracle. The BV example uses the same circuit.
- QFT is validated against the mathematical DFT on every basis state up to four qubits. The demo prints the transform of zero.
- QAOA uses direct diagonal cost phases in the simulator, not a hardware gate decomposition. Its finite parameter grid is not a proof of a global variational optimum. Compare expected cut value with exact and greedy scores, not wall-clock speedup.
- TSP and join ordering use classically enumerated marked states and include invalid binary encodings. They illustrate amplitude amplification; oracle creation already solves the toy optimization. The join cost is a fictional cardinality model, not a database benchmark.
- The classifier uses a tiny deterministic separable fixture. Perfect toy accuracy is not a generalization or quantum advantage claim.
- The repetition code corrects one X error, not phase errors or general quantum noise. For a logical zero, independent flip probability p gives logical error 3p²-2p³. Encoding worsens this model above p=0.5.
- All state-vector simulations are exponentially sized and capped at 12 qubits. Nothing in these examples establishes a practical quantum advantage.

### Optional physical hardware (phase 10)

The default command produces a circuit and expected ideal probabilities with no SDK, credentials or network. The submission adapter is separate from every offline experiment and test. It is not an entitlement or cost estimator. Before using it, verify your provider account, plan, quota, backend and possible charges. Never put tokens in the repository.

For IBM, install the optional SDKs in a separate virtual environment only if desired:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install qiskit qiskit-ibm-runtime
python hardware.py --shots 100
# Only after you configure credentials locally and explicitly accept possible costs:
# python hardware.py --submit --backend YOUR_BACKEND --shots 100 --accept-possible-cost
```

The live adapter uses a locally configured QiskitRuntimeService, an explicitly named backend, hardware-aware transpilation and SamplerV2. It returns a job ID without polling. Save the ID and inspect the result in the provider dashboard; compare observed 00/11 counts and unwanted 01/10 with the ideal prediction. No live execution is part of this curriculum's automated tests. The SDK versions and live backend behavior need validation in your environment before submission.

Provider references:
- IBM Sampler: https://quantum.cloud.ibm.com/docs/en/api/qiskit-ibm-runtime/server-side-sampler-sampler-v2
- IBM quickstart: https://qiskit.qotlabs.org/docs/guides/get-started-with-sampler
- Origin QPanda3: https://qcloud.originqc.com.cn/document/pyqpanda3-docs/en/tutorial/quantum-cloud-user-guide

For Origin Quantum, use the published QPanda3 guide to construct the same two-qubit Bell program and select a backend only after reviewing access and cost. An Origin-specific live adapter is not included yet.

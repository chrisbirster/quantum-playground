/* Original beginner course; no remote data. */
const lessons = [
  {
    "id": "start",
    "group": "Primer",
    "title": "What is a quantum computer?",
    "body": "A quantum computer is a specialized processor that controls physical quantum systems. Your laptop prepares instructions, a quantum processing unit (QPU) changes quantum states, and measurements return ordinary bits. It is more like a GPU accelerator than a replacement for a CPU. Quantum algorithms can help with certain structured problems, not every task.",
    "analogy": "Imagine a computer that can arrange waves so that some patterns reinforce and others cancel. The trick is designing those waves, not reading every possible answer.",
    "exercise": "CPU → circuit → QPU → measured bits → CPU. A simulator imitates those steps on a classical computer.",
    "question": "What comes back from a quantum processor?",
    "choices": [
      "All possible answers",
      "Ordinary measurement results",
      "A faster CPU"
    ],
    "answer": 1,
    "explanation": "Measurements return classical data; repeated runs estimate a distribution.",
    "demo": "",
    "command": ""
  },
  {
    "id": "bits",
    "group": "Primer",
    "title": "Bits, binary and logic",
    "body": "A bit is a classical value, either 0 or 1. Two bits have four possible strings: 00, 01, 10, 11. A register holds one definite string. NOT flips a bit; XOR returns 1 when its inputs differ. A controlled NOT flips a target only when its control is 1.",
    "analogy": "Think of a row of light switches. A circuit changes their positions according to rules.",
    "exercise": "Write every three-bit string, from 000 through 111. Apply NOT to the last bit.",
    "question": "How many strings can three classical bits represent?",
    "choices": [
      "3",
      "6",
      "8"
    ],
    "answer": 2,
    "explanation": "There are 2³ = 8 possible strings, but a classical register holds one at a time.",
    "demo": "bits",
    "command": ""
  },
  {
    "id": "probability",
    "group": "Primer",
    "title": "Probability and repeated trials",
    "body": "Probability describes how often an event is expected over repeated independent trials. A fair coin has probabilities 0.5 and 0.5. A finite sample may differ from the theoretical distribution; more samples usually improve estimation. A quantum shot is one execution and measurement of a prepared circuit.",
    "analogy": "If you flip a fair coin ten times, exactly five heads is not guaranteed.",
    "exercise": "Run 10 and 1000 shots below; compare relative frequencies with the theoretical probabilities.",
    "question": "Does a 50% probability guarantee exactly 50 heads in 100 trials?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "Random variation is normal; expected counts are not guaranteed.",
    "demo": "coin",
    "command": "python3 lab.py coin"
  },
  {
    "id": "vectors",
    "group": "Primer",
    "title": "Vectors and matrices",
    "body": "A vector is an ordered list of numbers. A matrix is a rectangular array that can transform a vector. In quantum computing a state vector stores amplitudes and gates act like matrices. For a one-qubit state [a,b], X maps it to [b,a]. No calculus is required for the first experiments.",
    "analogy": "Imagine an arrow with two coordinates. A matrix can rotate or reflect it.",
    "exercise": "Multiply X = [[0,1],[1,0]] by [1,0] to obtain [0,1].",
    "question": "What does the X matrix do to [1,0]?",
    "choices": [
      "Leaves it unchanged",
      "Maps it to [0,1]",
      "Deletes the vector"
    ],
    "answer": 1,
    "explanation": "X exchanges the two amplitudes.",
    "demo": "",
    "command": ""
  },
  {
    "id": "complex",
    "group": "Primer",
    "title": "Complex numbers and phase",
    "body": "A complex number has real and imaginary parts: a + bi, where i² = −1. Its squared magnitude is a²+b². Quantum amplitudes may be complex. Two amplitudes with the same magnitude can have different phases; those phases affect later interference. Global phase alone does not change measurement statistics.",
    "analogy": "Think of arrows of equal length pointing in different directions. They can add or cancel.",
    "exercise": "Compare +1/√2 and −1/√2: each has squared magnitude 1/2, but their sum is zero.",
    "question": "Why is phase important?",
    "choices": [
      "It determines a qubit's serial number",
      "It can change interference",
      "It makes all measurements deterministic"
    ],
    "answer": 1,
    "explanation": "Relative phase changes how amplitudes combine.",
    "demo": "",
    "command": ""
  },
  {
    "id": "qubit",
    "group": "Primer",
    "title": "Anatomy of a qubit",
    "body": "A qubit is a controllable two-level quantum system. Its pure state is α|0⟩ + β|1⟩ with |α|² + |β|² = 1. Measuring in the computational basis returns 0 or 1 with those respective probabilities. A qubit might be encoded in an ion, photon or superconducting circuit.",
    "analogy": "A spinning coin is a useful first analogy, but it cannot capture quantum phase or interference.",
    "exercise": "Adjust the rotation angle and watch P(0) and P(1) change. RY(θ)|0⟩ gives cos(θ/2)|0⟩ + sin(θ/2)|1⟩.",
    "question": "If α = √0.75 and β = √0.25, what is P(1)?",
    "choices": [
      "25%",
      "50%",
      "75%"
    ],
    "answer": 0,
    "explanation": "Measurement probabilities are squared magnitudes.",
    "demo": "rotation",
    "command": ""
  },
  {
    "id": "bloch",
    "group": "Primer",
    "title": "The Bloch sphere",
    "body": "The Bloch sphere represents pure one-qubit states as points on a sphere. The north pole is |0⟩, the south pole |1⟩. Equatorial states have equal computational-basis probabilities but can differ in phase. Rotations move the state around the sphere. A global phase does not change the represented point.",
    "analogy": "A globe helps you picture the state of one qubit, not the shape of a physical particle.",
    "exercise": "Move RY from 0° to 90° to 180°. These are north pole, equator, south pole along one meridian.",
    "question": "Do all equatorial states have identical relative phase?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "They have equal Z measurement probabilities, but different relative phases.",
    "demo": "rotation",
    "command": ""
  },
  {
    "id": "superposition",
    "group": "Primer",
    "title": "Superposition and measurement",
    "body": "Applying H to |0⟩ prepares (|0⟩+|1⟩)/√2. Measuring yields 0 or 1 with equal probability. Superposition is a coherent combination of amplitudes, not merely ignorance of a pre-existing classical value. After a projective measurement in this basis, the measured state is the corresponding basis state.",
    "analogy": "A wave can combine contributions; an ordinary hidden coin does not reproduce all quantum effects.",
    "exercise": "Compare H with H followed by H. The second H undoes the first if there is no intermediate measurement.",
    "question": "Can you retrieve both possible outcomes in one measurement?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "A single computational-basis measurement returns one bit string.",
    "demo": "interference",
    "command": "python3 lab.py interference"
  },
  {
    "id": "multi",
    "group": "Primer",
    "title": "Multiple qubits",
    "body": "For n qubits, a pure state has 2ⁿ computational-basis amplitudes. Two independent |+⟩ states give 00, 01, 10, 11 with equal probabilities. The full state cannot generally be reconstructed from a single measurement. Simulators pay exponential memory cost to store arbitrary state vectors.",
    "analogy": "Two switches have four configurations; a quantum state assigns amplitudes to all four.",
    "exercise": "Compare two independent H gates with the Bell circuit in the next lesson.",
    "question": "How many amplitudes describe an arbitrary three-qubit pure state?",
    "choices": [
      "3",
      "6",
      "8"
    ],
    "answer": 2,
    "explanation": "There are 2³ amplitudes, with normalization and global phase constraints.",
    "demo": "bell",
    "command": ""
  },
  {
    "id": "entanglement",
    "group": "Primer",
    "title": "Entanglement: how it is created",
    "body": "Two independently prepared qubits are not automatically entangled. Prepare A and B in |00⟩, apply H to A, then CNOT with A controlling B. The resulting Bell state (|00⟩+|11⟩)/√2 cannot be written as a product of two individual pure states. A controlled physical interaction creates it; remote systems may use photons and a joint measurement. Once prepared, the link need not remain connected, but environmental interactions can degrade the state.",
    "analogy": "Two matching sealed envelopes can mimic same-basis outcomes, but cannot explain all quantum correlations across measurement choices. Bell tests distinguish the stronger quantum behavior under their assumptions.",
    "exercise": "Compare independent, classically correlated, and Bell states in Z and X bases. The mixture and Bell state match in Z but differ in X. This illustrates coherence, not a full Bell-inequality test.",
    "question": "What is required to entangle two independently created qubits?",
    "choices": [
      "Matching IDs",
      "A suitable physical quantum interaction or mediated protocol",
      "An ordinary internet connection alone"
    ],
    "answer": 1,
    "explanation": "An appropriate physical protocol is required; entanglement cannot send a chosen message faster than light.",
    "demo": "bell",
    "command": "python3 lab.py bell"
  },
  {
    "id": "interference",
    "group": "Primer",
    "title": "Interference: the engine of algorithms",
    "body": "Amplitudes add before probabilities are calculated. H|0⟩ gives equal amplitudes. Applying H again produces |0⟩ because contributions to |1⟩ cancel. Insert Z between the H gates and the result becomes |1⟩. An intermediate measurement destroys the coherence needed for this experiment.",
    "analogy": "Ripples from two sources reinforce or cancel; quantum amplitudes behave mathematically like waves.",
    "exercise": "Toggle H, HH and HZH below. Predict the result before running.",
    "question": "What happens when H is applied twice to |0⟩ without measurement?",
    "choices": [
      "Always 0 ideally",
      "Always 1 ideally",
      "50/50"
    ],
    "answer": 0,
    "explanation": "H is its own inverse, so HH returns the initial state.",
    "demo": "interference",
    "command": "python3 lab.py interference"
  },
  {
    "id": "gates",
    "group": "Primer",
    "title": "Quantum gates and circuits",
    "body": "Gates are reversible unitary operations on quantum states. X flips basis states, H creates or recombines superposition, Z changes relative phase, RY rotates a state and CNOT conditionally flips a target. Circuits describe the sequence of operations; measurement is not a unitary gate. In diagrams time runs left to right.",
    "analogy": "Treat gates like a small instruction set for a specialized processor.",
    "exercise": "Build a two-qubit circuit: H on q0, then CNOT q0→q1. Read the resulting probabilities.",
    "question": "Which operation can entangle two suitable input qubits?",
    "choices": [
      "CNOT",
      "A classical print statement",
      "Measurement of one unrelated qubit"
    ],
    "answer": 0,
    "explanation": "CNOT is a two-qubit gate; it entangles some inputs, not every input.",
    "demo": "circuit",
    "command": ""
  },
  {
    "id": "stack",
    "group": "Primer",
    "title": "The 100-foot software stack",
    "body": "Application code formulates a problem; an algorithm designs operations; an SDK constructs a circuit; a compiler maps it to native gates and connectivity; a runtime schedules the job; hardware control executes it. Measurements return classical data for post-processing. Origin Pilot is an example of quantum runtime/control software. Our Python lab skips hardware and models ideal amplitudes.",
    "analogy": "Like a GPU pipeline: application → compiler → accelerator → results, with different physics.",
    "exercise": "Trace where your Python code, circuit, transpiler, QPU and measurements belong. Identify what the simulator replaces.",
    "question": "What is a transpiler for?",
    "choices": [
      "Mapping circuits to supported hardware operations",
      "Creating entanglement over ordinary HTTP",
      "Reading every amplitude from a QPU"
    ],
    "answer": 0,
    "explanation": "A transpiler adapts a logical circuit to the target's gates and connectivity.",
    "demo": "",
    "command": ""
  },
  {
    "id": "review",
    "group": "Primer",
    "title": "Primer checkpoint",
    "body": "You now know bits, probabilities, complex amplitudes, qubits, superposition, phase, entanglement, interference, gates, measurement and the execution stack. Explain each in your own words before the labs. A quantum processor is not an automatic exponential-speed computer.",
    "analogy": "Teach a friend the difference between a random coin and a coherent state.",
    "exercise": "Use the circuit builder to produce 00/11, then apply CNOT and H again to recover 00. Explain why a simple correlation is not a proof of entanglement.",
    "question": "Which statement is true?",
    "choices": [
      "A quantum computer reads every possible answer",
      "Entanglement permits chosen instant messages",
      "Quantum circuits manipulate amplitudes and return samples"
    ],
    "answer": 2,
    "explanation": "Algorithms exploit structure and interference; measurement is limited.",
    "demo": "circuit",
    "command": "python3 lab.py all"
  },
  {
    "id": "lab1",
    "group": "Labs",
    "title": "01 · Fundamentals and Grover search",
    "body": "The lab's state-vector simulator implements H and CNOT, then samples probabilities. Grover search marks a known target with a phase flip and reflects amplitudes about their mean. For one marked state in eight, two ideal iterations yield about 94.5% target probability. The Trendinary example marks high-scoring combinations classically first.",
    "analogy": "Imagine turning up the volume on the desired answer while quieting others.",
    "exercise": "Run coin, bell, interference, grover and trends. Compare 12.5% uniform success with the Grover distribution; try too many iterations below.",
    "question": "Does more Grover iteration always improve success?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "Amplitude rotates; too many iterations can reduce success.",
    "demo": "grover",
    "command": "python3 lab.py all"
  },
  {
    "id": "lab2",
    "group": "Labs",
    "title": "02 · Quantum teleportation",
    "body": "Teleportation transfers an unknown quantum state using a shared Bell pair, two local gates, two measurement bits, classical communication and conditional corrections. The original state is consumed. The simulator explicitly calculates four possible outcomes and verifies the corrected state in each branch.",
    "analogy": "You transfer a state, not a physical object or a message faster than light.",
    "exercise": "Run the teleportation lab. Compare the four branch probabilities and Bob's final complex amplitudes.",
    "question": "What must Bob receive to correct his state?",
    "choices": [
      "Two classical bits",
      "A copy of the unknown state",
      "Nothing"
    ],
    "answer": 0,
    "explanation": "Classical communication is essential.",
    "demo": "",
    "command": "python3 advanced.py teleport"
  },
  {
    "id": "lab3",
    "group": "Labs",
    "title": "03 · Hidden functions",
    "body": "Deutsch–Jozsa distinguishes promised constant from balanced Boolean functions using a quantum oracle query. Bernstein–Vazirani recovers a hidden bit string s from f(x)=parity(s AND x). The lab uses affine parity oracles; H gates and phase kickback reveal the hidden string. The advantage is in oracle-query complexity under these assumptions, not necessarily wall time.",
    "analogy": "A puzzle box answers questions about a secret rule. Quantum interference can reveal the rule with fewer queries in this model.",
    "exercise": "Run oracles and find the index with probability 1 for secret 101 (decimal 5).",
    "question": "What does BV recover in this example?",
    "choices": [
      "A hidden bit string",
      "A physical particle",
      "A shortest route"
    ],
    "answer": 0,
    "explanation": "The hidden parity mask is 101.",
    "demo": "",
    "command": "python3 advanced.py oracles"
  },
  {
    "id": "lab4",
    "group": "Labs",
    "title": "04 · Quantum Fourier transform",
    "body": "The QFT changes an amplitude vector into a frequency-like representation. It is a unitary transform built from H, controlled phases and swaps; it underlies phase estimation and period finding. The lab transforms |000⟩ into equal amplitudes 1/√8 and tests basis states against a discrete Fourier transform. It does not expose the full transformed vector on hardware.",
    "analogy": "Think of decomposing a sound wave into frequencies, with quantum amplitudes instead of audio samples.",
    "exercise": "Run qft. Why do eight amplitudes each have squared magnitude 1/8?",
    "question": "Can a QPU directly print all QFT amplitudes in one shot?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "Measurements return a sample, not the complete vector.",
    "demo": "",
    "command": "python3 advanced.py qft"
  },
  {
    "id": "lab5",
    "group": "Labs",
    "title": "05 · QAOA optimization",
    "body": "QAOA alternates a cost-dependent phase operation and a mixing operation. A classical optimizer tunes angles based on the expected objective. Our four-vertex MaxCut example scores edges crossing partitions. One layer achieves about 3.21 expected cut versus 2.50 uniform and 4 for both greedy and exact baselines.",
    "analogy": "Try different recipes, evaluate their scores, then adjust the recipe.",
    "exercise": "Run qaoa. Compare expected score, optimum probability and greedy score. Explain why expected score and best sampled score differ.",
    "question": "Which method had the highest achieved cut in this fixture?",
    "choices": [
      "QAOA expectation",
      "Classical greedy and exact",
      "Uniform expectation"
    ],
    "answer": 1,
    "explanation": "Classical methods reach 4; the QAOA expectation is smaller.",
    "demo": "",
    "command": "python3 advanced.py qaoa"
  },
  {
    "id": "lab6",
    "group": "Labs",
    "title": "06 · Traveling salesman",
    "body": "Find the shortest round trip visiting every city exactly once. The toy example fixes city 0 and enumerates six tours of three other cities. It then uses Grover to amplify two minimum-cost tours, each costing 11. Invalid binary encodings are also tracked. The classical enumeration already solves the problem.",
    "analogy": "Choose the cheapest delivery loop, not merely the closest next stop.",
    "exercise": "Run tsp. Compare the six costs, two marked indices and uniform baseline of 2/8.",
    "question": "Does a precomputed optimal-tour oracle demonstrate a practical speedup?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "The oracle construction already required solving the toy problem.",
    "demo": "grover",
    "command": "python3 advanced.py tsp"
  },
  {
    "id": "lab7",
    "group": "Labs",
    "title": "07 · Database join ordering",
    "body": "A database optimizer chooses how to join tables based on estimated cardinality and cost. The fixture contains users, events and topics. Six ordered plans are evaluated with a synthetic cost model; two have minimum estimated work 600000. Grover amplifies those plans after classical enumeration. Real databases use more sophisticated optimizers.",
    "analogy": "Join selective tables first to reduce the size of intermediate results.",
    "exercise": "Run joins. Compare events→topics→users (600000) with users→topics→events (20002000).",
    "question": "What does the result measure?",
    "choices": [
      "Real database latency",
      "Synthetic estimated work",
      "Guaranteed quantum speedup"
    ],
    "answer": 1,
    "explanation": "It is an illustrative cost model, not a SQL benchmark.",
    "demo": "",
    "command": "python3 advanced.py joins"
  },
  {
    "id": "lab8",
    "group": "Labs",
    "title": "08 · Quantum machine learning",
    "body": "A variational circuit has adjustable gate angles. The example encodes a scalar feature with RY, adds a trainable rotation and predicts from P(1). Classical grid search minimizes training squared error. Both the quantum circuit and a classical sign threshold classify all four toy holdout examples correctly.",
    "analogy": "Adjust a decision boundary using training examples, then evaluate separate data.",
    "exercise": "Run qml. Compare train loss and holdout accuracy with the classical baseline.",
    "question": "Does perfect accuracy on four separable examples prove quantum advantage?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "Small toy accuracy is not evidence of generalization or speedup.",
    "demo": "rotation",
    "command": "python3 advanced.py qml"
  },
  {
    "id": "lab9",
    "group": "Labs",
    "title": "09 · Noise and error correction",
    "body": "Quantum states are fragile. Noise can change amplitudes or phase. The three-qubit repetition code encodes α|000⟩+β|111⟩ and corrects one independent X error without measuring the logical value. For logical zero the error probability becomes 3p²−2p³. At p=0.1, fidelity rises from 90% to 97.2%. It does not correct arbitrary phase errors.",
    "analogy": "Three copies of a classical vote give intuition, but quantum encoding is not cloning an unknown state.",
    "exercise": "Move the physical error slider past 50%. Explain why this restricted model gets worse.",
    "question": "What kind of noise does this example correct?",
    "choices": [
      "Every possible quantum error",
      "One bit-flip error",
      "Only classical network delays"
    ],
    "answer": 1,
    "explanation": "The repetition code corrects one X error; general quantum error correction requires more.",
    "demo": "noise",
    "command": "python3 advanced.py noise"
  },
  {
    "id": "lab10",
    "group": "Labs",
    "title": "10 · From simulator to hardware",
    "body": "The offline hardware preview emits an OpenQASM Bell circuit, with H, CNOT and measurement. Real execution requires an SDK, compatible backend, account, quota and cost review. Our optional IBM adapter is explicitly gated and has only mocked submission tests. An Origin-specific adapter is not included. The course never submits jobs.",
    "analogy": "An emulator predicts ideal behavior; real hardware may return unwanted 01 or 10 counts due to noise.",
    "exercise": "Run hardware.py without flags and inspect the QASM. Compare ideal output with what a noisy device might produce.",
    "question": "Does visiting this course submit a real quantum job?",
    "choices": [
      "Yes",
      "No"
    ],
    "answer": 1,
    "explanation": "Everything on the site is local browser simulation; real submission is separate and optional.",
    "demo": "bell",
    "command": "python3 hardware.py"
  }
];
if(typeof module !== 'undefined') module.exports=lessons;

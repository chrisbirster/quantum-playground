"""Phase 10: offline circuit preview; optional explicit IBM QPU submission."""
import argparse
import json
import unittest
from unittest.mock import patch

QASM = """OPENQASM 2.0;
include "qelib1.inc";
qreg q[2];
creg c[2];
h q[0];
cx q[0],q[1];
measure q[0] -> c[0];
measure q[1] -> c[1];
"""


def plan(shots):
    if not 1 <= shots <= 1024:
        raise ValueError("Shots must be between 1 and 1024")
    return {"circuit": "bell", "qubits": 2, "shots": shots,
            "qasm": QASM, "ideal_probabilities": {"00": .5, "11": .5}}


def submit(backend_name, shots):
    """Uses an existing locally configured account; no automatic backend selection."""
    from qiskit import QuantumCircuit
    from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager
    from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2
    service = QiskitRuntimeService()
    backend = service.backend(backend_name)
    circuit = QuantumCircuit.from_qasm_str(QASM)
    isa = generate_preset_pass_manager(backend=backend, optimization_level=1).run(circuit)
    job = SamplerV2(mode=backend).run([isa], shots=shots)
    return job.job_id()


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--shots", type=int, default=100)
    parser.add_argument("--submit", action="store_true")
    parser.add_argument("--backend")
    parser.add_argument("--accept-possible-cost", action="store_true")
    args = parser.parse_args(argv)
    try:
        preview = plan(args.shots)
    except ValueError as exc:
        parser.error(str(exc))
    if not args.submit:
        print(json.dumps(preview, indent=2))
        return
    if not args.backend or not args.accept_possible_cost:
        parser.error("Submission requires --backend NAME and --accept-possible-cost")
    print("Submitted job ID:", submit(args.backend, args.shots))


class HardwareTests(unittest.TestCase):
    def test_preview(self):
        self.assertEqual(plan(100)["shots"], 100)
        self.assertAlmostEqual(sum(plan(100)["ideal_probabilities"].values()), 1)
        with self.assertRaises(ValueError):
            plan(1025)

    def test_no_implicit_submission(self):
        with patch(__name__ + ".submit") as mocked:
            main([])
            with self.assertRaises(SystemExit):
                main(["--submit", "--backend", "example"])
            with self.assertRaises(SystemExit):
                main(["--submit", "--accept-possible-cost"])
            mocked.assert_not_called()

    def test_explicit_submission_dispatch(self):
        with patch(__name__ + ".submit", return_value="mock-job") as mocked:
            main(["--submit", "--backend", "example", "--accept-possible-cost", "--shots", "12"])
            mocked.assert_called_once_with("example", 12)


if __name__ == "__main__":
    main()

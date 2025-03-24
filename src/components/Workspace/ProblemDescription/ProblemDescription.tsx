import { BsCheck2Circle } from "react-icons/bs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { DBProblem } from "@/utils/types/problem";

interface Example {
  input: string;
  output: string;
  explanation: string;
}

interface ProblemDescriptionProps {
  Id: string;
  problem: DBProblem;
  section: string;
  _solved: boolean;
}

const ProblemDescription: React.FC<ProblemDescriptionProps> = ({ Id, section, problem, _solved }) => {
  if (!problem) {
    return (
      <div className="flex items-center text-white">
        <AiOutlineLoading3Quarters className="animate-spin mr-2" />
        Loading problem...
      </div>
    );
  }

  // Safely parsing test cases and examples
  const examples: Example[] = Array.isArray(problem.Example)
    ? problem.Example.map((example, idx) => {
        if (typeof example === "string") {
          return {
            input: example,
            output: problem.ExpectedOutputs?.[idx] || "Not provided",
            explanation: problem.Explanations?.[idx] || "No explanation provided.",
          };
        }

        // If example is of type Example (object)
        return {
          input: (example as Example).input || "Input not provided",
          output: (example as Example).output || "Output not provided",
          explanation: (example as Example).explanation || "Explanation not provided",
        };
      })
    : [];

  return (
    <div className="bg-dark-layer-1 p-5 rounded-lg shadow-md text-white h-full overflow-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">{problem.Title}</h2>
        {_solved && <BsCheck2Circle className="text-green-500 text-2xl" />}
      </div>

      {/* Difficulty */}
      <p
        className={`text-sm mb-2 ${
          problem.Difficulty === "Easy"
            ? "text-green-400"
            : problem.Difficulty === "Medium"
            ? "text-yellow-400"
            : "text-red-400"
        }`}
      >
        Difficulty: {problem.Difficulty}
      </p>

      {/* Description */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Description:</h3>
        <p className="text-sm">{problem.Description || "No description available."}</p>
      </div>

      {/* Examples */}
      {examples.length > 0 ? (
        <div className="mb-4">
          {examples.map((example, idx) => (
            <div key={idx} className="mb-4 bg-gray-800 p-3 rounded">
              <h3 className="text-lg font-semibold mb-2">Example {idx + 1}:</h3>
              <p className="text-sm mb-1">
                <strong>Input:</strong> {example.input}
              </p>
              <p className="text-sm mb-1">
                <strong>Output:</strong> {example.output}
              </p>
              <p className="text-sm">
                <strong>Explanation:</strong> {example.explanation}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm">No examples available.</p>
      )}

      {/* Constraints */}
      {problem.Constraints?.length > 0 ? (
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Constraints:</h3>
          <ul className="list-disc ml-5 text-sm">
            {problem.Constraints.map((constraint, idx) => (
              <li key={idx}>{constraint}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm">No constraints available.</p>
      )}
    </div>
  );
};

export default ProblemDescription;
// "[ {"input": "s = ababd, "Output": "bab"}] "
// (string)


// 1
// " [{"input": "s = "abbc"", "Output": "bb"}]"
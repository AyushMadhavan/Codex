import { BsCheck2Circle } from "react-icons/bs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { DBProblem } from "@/utils/types/problem";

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

  // Parsing test cases
  const examples = problem.TestCases?.map((testCase, idx) => {
    const inputMatch = testCase.match(/nums = \[([^\]]*)\], target = (\d+)/);
    const output = problem.ExpectedOutputs?.[idx] || "Not provided";
    const explanation = problem.Explanations?.[idx] || "No explanation provided.";

    return {
      input: inputMatch ? `nums = [${inputMatch[1]}], target = ${inputMatch[2]}` : testCase,
      output,
      explanation,
    };
  }) || [];

  return (
    <div className="bg-dark-layer-1 p-5 rounded-lg shadow-md text-white h-full overflow-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">{problem.Title}</h2>
        {_solved && <BsCheck2Circle className="text-green-500 text-2xl" />}
      </div>

      {/* Difficulty */}
      <p className={`text-sm mb-2 ${problem.Difficulty === "Easy" ? "text-green-400" : problem.Difficulty === "Medium" ? "text-yellow-400" : "text-red-400"}`}>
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
              <p className="text-sm mb-1"><strong>Input:</strong> {example.input}</p>
              <p className="text-sm mb-1"><strong>Output:</strong> {example.output}</p>
              <p className="text-sm"><strong>Explanation:</strong> {example.explanation}</p>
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

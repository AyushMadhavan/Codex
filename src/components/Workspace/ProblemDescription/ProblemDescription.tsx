import { BsCheck2Circle } from "react-icons/bs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { DBProblem } from "@/utils/types/problem";

type ProblemDescriptionProps = {
  Id: string;
  problem: DBProblem;
  section: string;
  _solved: boolean;
};

const ProblemDescription: React.FC<ProblemDescriptionProps> = ({ Id, section, problem, _solved }) => {
  if (!problem) {
    return (
      <div className="flex items-center text-white">
        <AiOutlineLoading3Quarters className="animate-spin mr-2" />
        Loading problem...
      </div>
    );
  }

  return (
    <div className="bg-dark-layer-1 p-5 rounded-lg shadow-md text-white">
      {/* Problem Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">{problem.Title}</h2>
        {_solved && <BsCheck2Circle className="text-green-500 text-2xl" />}
      </div>

      {/* Difficulty Label */}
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

      {/* Section Display */}
      <p className="text-sm mb-2">Section: {section}</p>

      {/* Problem Description */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Description:</h3>
        <p className="text-sm">{problem.Description || "No description available."}</p>
      </div>

      {/* Test Cases */}
      {Array.isArray(problem.TestCases) && problem.TestCases.length > 0 ? (
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Test Cases:</h3>
          <ul className="list-disc ml-5 text-sm">
            {problem.TestCases.map((testCase, idx) => (
              <li key={idx}>{testCase}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm">No test cases available.</p>
      )}
    </div>
  );
};

export default ProblemDescription;

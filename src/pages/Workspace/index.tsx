import { useEffect, useState } from "react";
import Split from "react-split";
import ProblemDescription from "./ProblemDescription/ProblemDescription";
import Playground from "./Playground/Playground";
import Confetti from "react-confetti";
import useWindowSize from "@/hooks/useWindowSize";
import { DBProblem } from "@/utils/types/problem";

interface WorkspaceProps {
  problem: DBProblem;
  section: string;
  goBack: () => void;
}

const Workspace: React.FC<WorkspaceProps> = ({ problem, section, goBack }) => {
  const { width, height } = useWindowSize();
  const [success, setSuccess] = useState(false);
  const [solved, setSolved] = useState(false);

  // Log for debugging purposes
  console.log("Section:", section, "Problem ID:", problem.Id);

  return (
    <>
      <button
        onClick={goBack} // Call goBack to reset to problem list
         className="absolute  left-4 bg-transparent text-white text-lg px-4 py-2 rounded-md hover:bg-gray-600/20 transition"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="25"
          height="25"
          fill="currentColor"
          className="bi bi-arrow-left-circle overflow-y-hidden"
          viewBox="0 0 16 16"
        >
          <path
            fillRule="evenodd"
            d="M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8m15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-4.5-.5a.5.5 0 0 1 0 1H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5z"
          />
        </svg>
      </button>

      <Split
        className="split flex h-[calc(100vh-50px)] w-full overflow-y-hidden bg-black"
        minSize={300} // Ensure each pane has a minimum width for usability
        direction="horizontal"
        sizes={[50, 50]}
        gutterSize={10} // Set the gutter size to make it more visible
      >
        <div className="bg-dark-layer-1 h-full mt-10 w-full overflow-y-hidden">
          <Split
            className="h-[calc(80vh)] w-full" // Adjusted height to account for topbar or navbar
            direction="vertical"
            sizes={[100]} // Single pane for now
            minSize={60}
          >
            <ProblemDescription
              Id={problem.Id}
              section={section}
              problem={problem}
              _solved={solved}
            />
          </Split>
        </div>
        <div className="bg-dark-fill-2 h-full w-full ">
          <Playground
            problem={problem}
            setSuccess={setSuccess}
            setSolved={setSolved}
            section={section}
          />
          {success && (
            <Confetti
              gravity={0.3}
              tweenDuration={4000}
              width={width - 1}
              height={height - 1}
            />
          )}
        </div>
      </Split>
    </>
  );
};

export default Workspace;
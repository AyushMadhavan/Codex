import { useEffect, useState } from "react";
import Split from "react-split";
import ProblemDescription from "@/pages/Workspace/ProblemDescription/ProblemDescription";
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
    <Split
      className="split flex h-[calc(100vh-50px)] w-full overflow-y-hidden"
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
      <div className="bg-dark-fill-2 h-full w-full">
        {/* Pass the section prop to Playground */}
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
  );
};

export default Workspace;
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
}

const Workspace: React.FC<WorkspaceProps> = ({ problem, section }) => {
  const { width, height } = useWindowSize();
  const [success, setSuccess] = useState(false);
  const [solved, setSolved] = useState(false);

  console.log("Section:", section, "Problem ID:", problem.Id);

  return (
    <Split className="split" minSize={0}>
      <ProblemDescription Id={problem.Id} section={section} problem={problem} _solved={solved} />
      <div className="bg-dark-fill-2">
        <Playground problem={problem} setSuccess={setSuccess} setSolved={setSolved} />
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

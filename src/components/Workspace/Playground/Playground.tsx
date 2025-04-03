import { useState, useEffect } from "react";
import PreferenceNav from "@/pages/Workspace/Playground/PreferenceNav/PreferenceNav";
import Split from "react-split";
import CodeMirror from "@uiw/react-codemirror";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import EditorFooter from "./EditorFooter";
import { DBProblem } from "@/utils/types/problem";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/firebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import axios from "axios";
import confetti from "canvas-confetti";
import useLocalStorage from "@/hooks/useLocalStorage";

// Type for Judge0 submission response (POST /submissions)
interface Judge0SubmissionResponse {
  token: string;
}

// Type for Judge0 result response (GET /submissions/{token})
interface Judge0Result {
  status: { id: number; description: string };
  stdout?: string;
  stderr?: string;
  compile_output?: string;
}

type PlaygroundProps = {
  problem: DBProblem;
  setSuccess: React.Dispatch<React.SetStateAction<boolean>>;
  setSolved: React.Dispatch<React.SetStateAction<boolean>>;
  section: string;
};

export interface ISettings {
  fontSize: string;
  settingsModalIsOpen: boolean;
  dropdownIsOpen: boolean;
}

const Playground: React.FC<PlaygroundProps> = ({ problem, setSuccess, setSolved, section }) => {
  const [activeTestCaseId, setActiveTestCaseId] = useState<number>(0);
  const [userCode, setUserCode] = useState<string>(problem.starterCode);
  const [fontSize, setFontSize] = useLocalStorage("lcc-fontSize", "16px");
  const [settings, setSettings] = useState<ISettings>({
    fontSize: fontSize,
    settingsModalIsOpen: false,
    dropdownIsOpen: false,
  });
  const [language, setLanguage] = useState<string>("javascript");
  const [user] = useAuthState(auth);
  const {
    query: { pid },
  } = useRouter();

  // Track the status of each test case (true = passed, false = failed, null = not yet run)
  const [testCaseResults, setTestCaseResults] = useState<(boolean | null)[]>(
    new Array(problem.TestCases.length).fill(null)
  );

  const languageMap = {
    javascript: { id: 63, extension: javascript() },
    python: { id: 71, extension: python() },
    cpp: { id: 54, extension: cpp() },
    c: { id: 50, extension: cpp() },
  };

  // Clear code editor when the problem changes
  useEffect(() => {
    console.log("Problem changed. New problem ID:", problem.Id);
    // Reset userCode to the new problem's starterCode
    setUserCode(problem.starterCode);
    // Clear localStorage for the current problem's code
    console.log("Clearing localStorage for key:", `code-${problem.Id}`);
    localStorage.removeItem(`code-${problem.Id}`);
    // Reset test case results for the new problem
    setTestCaseResults(new Array(problem.TestCases.length).fill(null));
    setActiveTestCaseId(0); // Reset to the first test case
  }, [problem.Id]); // Trigger when the problem ID changes

  // Clear code editor and localStorage on logout or user change
  useEffect(() => {
    console.log("User state changed. User:", user);
    if (!user) {
      // When user logs out, reset the code editor to the starter code
      console.log("User logged out. Resetting code editor to starter code.");
      setUserCode(problem.starterCode);
      // Clear all code-related localStorage entries
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("code-")) {
          console.log("Clearing localStorage key:", key);
          localStorage.removeItem(key);
        }
      });
    } else {
      // When a user logs in, load their saved code or use the starter code
      console.log("User logged in. Loading saved code for problem ID:", problem.Id);
      const code = localStorage.getItem(`code-${problem.Id}`);
      setUserCode(code ? JSON.parse(code) : problem.starterCode);
    }
  }, [user, problem.Id, problem.starterCode]); // Trigger when the user or problem ID changes

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please login to submit your code");
      return;
    }

    const selectedLanguage = languageMap[language as keyof typeof languageMap]?.id;
    if (!selectedLanguage) {
      toast.error("Invalid language selected");
      return;
    }

    try {
      // Step 1: Submit Code to Judge0 (POST /submissions)
      const submitResponse = await axios.post<Judge0SubmissionResponse>(
        "https://judge0-ce.p.rapidapi.com/submissions",
        {
          source_code: userCode,
          language_id: selectedLanguage,
          stdin: problem.TestCases[activeTestCaseId].input,
          base64_encoded: false,
        },
        {
          headers: {
            "x-rapidapi-key": "0bc6ea79d1msh997218817bbd38bp121565jsn6033881244a1",
            "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
            "Content-Type": "application/json",
          },
        }
      );

      const token = submitResponse.data.token;
      console.log("Submission Token:", token);

      // Step 2: Poll for Result (GET /submissions/{token})
      const getResult = async (): Promise<Judge0Result> => {
        const resultResponse = await axios.get<Judge0Result>(
          `https://judge0-ce.p.rapidapi.com/submissions/${token}?base64_encoded=false`,
          {
            headers: {
              "x-rapidapi-key": "0bc6ea79d1msh997218817bbd38bp121565jsn6033881244a1",
              "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
            },
          }
        );
        return resultResponse.data;
      };

      let result: Judge0Result;
      do {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        result = await getResult();
      } while (result.status.id < 3);

      // Step 3: Process the Result
      if (result.status.id === 3) {
        const output = result.stdout ? result.stdout.replace(/\s/g, "") : "";
        const expectedOutput = problem.TestCases[activeTestCaseId].outputs
          ? problem.TestCases[activeTestCaseId].outputs.replace(/\s/g, "")
          : "";

        console.log("Raw Output:", result.stdout);
        console.log("Raw Expected Output:", problem.TestCases[activeTestCaseId].outputs);
        console.log("Normalized Output:", output);
        console.log("Normalized Expected Output:", expectedOutput);

        if (output === expectedOutput) {
          toast.success("Test Case Passed ✅", { position: "top-center" });
          setTestCaseResults((prev) => {
            const newResults = [...prev];
            newResults[activeTestCaseId] = true;
            return newResults;
          });
        } else {
          toast.error("Test Case Failed ❌", { position: "top-center" });
          setTestCaseResults((prev) => {
            const newResults = [...prev];
            newResults[activeTestCaseId] = false;
            return newResults;
          });
        }
      } else {
        toast.error("Test Case Failed ❌", { position: "top-center" });
        setTestCaseResults((prev) => {
          const newResults = [...prev];
          newResults[activeTestCaseId] = false;
          return newResults;
        });
      }

      // Step 4: Check if all test cases have passed
      const allTestCasesPassed = testCaseResults.every((result) => result === true);
      if (allTestCasesPassed) {
        toast.success("Congrats 🎉", { position: "top-center" });
        setSuccess(true);
        setSolved(true);

        // Update Firestore to mark the problem as solved for the user
        if (user) {
          const userId = user.uid;
          const problemDocId = `${section}_${problem.Id}`;
          const solvedProblemRef = doc(db, "users", userId, "solvedProblems", problemDocId);

          await setDoc(solvedProblemRef, {
            section: section,
            problemId: problem.Id,
            solved: true,
            solvedAt: new Date().toISOString(),
          });
        }
        
      }
    } catch (error) {
      toast.error("Error submitting code", { position: "top-center" });
      console.error(error);
    }
  };

  const getCodeMirrorExtension = () => {
    return languageMap[language as keyof typeof languageMap]?.extension || javascript();
  };

  const onChange = (value: string) => {
    setUserCode(value);
    localStorage.setItem(`code-${problem.Id}`, JSON.stringify(value));
  };

  const testCases = problem.TestCases?.map((testCase) => ({
    input: testCase.input,
    outputs: testCase.outputs,
  })) || [];

  return (
    <div className="flex flex-col bg-dark-layer-1 relative h-full w-full">
      <PreferenceNav settings={settings} setSettings={setSettings} setLanguage={setLanguage} />

      <Split
        className="h-[calc(100vh-120px)] w-full"
        direction="vertical"
        sizes={[60, 40]}
        minSize={60}
      >
        <div className="w-full h-full overflow-auto">
          <CodeMirror
            value={userCode}
            theme={vscodeDark}
            onChange={onChange}
            extensions={[getCodeMirrorExtension()]}
            style={{ fontSize: settings.fontSize }}
          />
        </div>

        <div className="w-full px-5 overflow-auto">
          <div className="flex space-x-2 mb-4">
            {testCases.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveTestCaseId(index)}
                className={`px-4 py-2 rounded-md flex items-center space-x-2 ${
                  activeTestCaseId === index ? "bg-gray-600" : "bg-gray-800"
                } text-white`}
              >
                <span>Case {index + 1}</span>
                {testCaseResults[index] === true && (
                  <span className="text-green-400">✓</span>
                )}
                {testCaseResults[index] === false && (
                  <span className="text-red-400">✗</span>
                )}
              </button>
            ))}
          </div>

          {testCases.length > 0 && (
            <div className="mt-4 bg-gray-800 p-4 rounded-lg">
              <div className="text-white mb-2">
                <strong>Input:</strong> {testCases[activeTestCaseId].input}
              </div>
              <div className="text-white">
                <strong>Output:</strong> {testCases[activeTestCaseId].outputs}
              </div>
            </div>
          )}
        </div>
      </Split>

      <EditorFooter handleSubmit={handleSubmit} problem={problem} />
    </div>
  );
};

export default Playground;
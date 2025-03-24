import { useState, useEffect } from "react";
import PreferenceNav from "./PreferenceNav/PreferenceNav";
import Split from "react-split";
import CodeMirror from "@uiw/react-codemirror";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { javascript } from "@codemirror/lang-javascript";
import EditorFooter from "./EditorFooter";
import { DBProblem } from "@/utils/types/problem";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/firebase/firebase";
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
};

export interface ISettings {
  fontSize: string;
  settingsModalIsOpen: boolean;
  dropdownIsOpen: boolean;
}

const Playground: React.FC<PlaygroundProps> = ({ problem, setSuccess, setSolved }) => {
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

  const languageMap = {
    javascript: { id: 63, extension: javascript() },
  };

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
          stdin: problem.TestCases[activeTestCaseId], // Pass the current test case input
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

      const token = submitResponse.data.token; // Now TypeScript knows `data` has a `token` field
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

      let result: Judge0Result; // Explicitly type `result`
      do {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        result = await getResult();
      } while (result.status.id < 3); // Now TypeScript knows `result.status.id` exists

      // Step 3: Process the Result
      if (result.status.id === 3) {
        const output = result.stdout?.trim(); // Now TypeScript knows `result.stdout` is a string or undefined
        const expectedOutput = problem.ExpectedOutputs[activeTestCaseId]?.trim();
        if (output === expectedOutput) {
          toast.success("Test Case Passed ✅", { position: "top-center" });
          setSuccess(true);
          setSolved(true);
          confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
          });
        } else {
          toast.error("Test Case Failed ❌", { position: "top-center" });
        }
        console.log("Output:", output);
      } else {
        toast.error("Test Case Failed ❌", { position: "top-center" });
      }
    } catch (error) {
      toast.error("Error submitting code", { position: "top-center" });
      console.error(error);
    }
  };

  const getCodeMirrorExtension = () => {
    return languageMap[language as keyof typeof languageMap]?.extension || javascript();
  };

  useEffect(() => {
    const code = localStorage.getItem(`code-${pid}`);
    if (user) {
      setUserCode(code ? JSON.parse(code) : problem.starterCode);
    } else {
      setUserCode(problem.starterCode);
    }
  }, [pid, user, problem.starterCode]);

  const onChange = (value: string) => {
    setUserCode(value);
    localStorage.setItem(`code-${pid}`, JSON.stringify(value));
  };

  // Parse test cases for display
  const testCases = problem.TestCases?.map((testCase) => {
    const inputMatch = testCase.match(/nums = \[([^\]]*)\], target = (\d+)/);
    return {
      input: inputMatch ? `nums = [${inputMatch[1]}], target = ${inputMatch[2]}` : testCase,
    };
  }) || [];

  return (
    <div className="flex flex-col bg-dark-layer-1 relative overflow-x-hidden">
      <PreferenceNav settings={settings} setSettings={setSettings} setLanguage={setLanguage} />

      <Split className="h-[calc(100vh-94px)]" direction="vertical" sizes={[60, 40]} minSize={60}>
        <div className="w-full overflow-auto">
          <CodeMirror
            value={userCode}
            theme={vscodeDark}
            onChange={onChange}
            extensions={[getCodeMirrorExtension()]}
            style={{ fontSize: settings.fontSize }}
          />
        </div>

        <div className="w-full px-5 overflow-auto">
          {/* Test Case Buttons */}
          <div className="flex space-x-2 mb-4">
            {testCases.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveTestCaseId(index)}
                className={`px-4 py-2 rounded-md ${
                  activeTestCaseId === index ? "bg-gray-600" : "bg-gray-800"
                } text-white`}
              >
                Case {index + 1}
              </button>
            ))}
          </div>

          {/* Display Test Case */}
          {testCases.length > 0 && (
            <div className="mt-4 bg-gray-800 p-4 rounded-lg">
              <div className="text-white">
                <strong>Input:</strong> {testCases[activeTestCaseId].input}
              </div>
              <div className="text-white">
                <strong>Output:</strong> {problem.ExpectedOutputs[activeTestCaseId]}
              </div>
            </div>
          )}
        </div>
      </Split>

      <EditorFooter handleSubmit={handleSubmit} />
    </div>
  );
};

export default Playground;
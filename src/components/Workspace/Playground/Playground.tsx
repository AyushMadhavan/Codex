import { useState, useEffect } from "react";
import PreferenceNav from "./PreferenceNav/PreferenceNav";
import Split from "react-split";
import CodeMirror from "@uiw/react-codemirror";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { javascript } from "@codemirror/lang-javascript";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import EditorFooter from "./EditorFooter";
import { DBProblem, Problem } from "@/utils/types/problem";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/firebase/firebase";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import axios from "axios";
import confetti from "canvas-confetti";
import useLocalStorage from "@/hooks/useLocalStorage";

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

// Type for Judge0 submission response
interface Judge0SubmissionResponse {
    token: string;
}

// Type for Judge0 result response
interface Judge0Result {
    status: { id: number };
    stdout?: string;
    stderr?: string;
    compile_output?: string;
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

    // Map languages to their respective Judge0 IDs
    const languageMap = {
        javascript: { id: 63, extension: javascript() }, // Node.js
        python: { id: 71, extension: python() }, // Python 3
        java: { id: 62, extension: java() }, // Java
        c: { id: 50, extension: cpp() }, // C
        cpp: { id: 54, extension: cpp() }, // C++
    } as const;

    // Function to handle code submission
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
            // Step 1: Submit Code
            const submitResponse = await axios.post<Judge0SubmissionResponse>(
                "https://judge0-ce.p.rapidapi.com/submissions",
                {
                    source_code: userCode,
                    language_id: selectedLanguage,
                    stdin: "",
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

            // Step 2: Poll for Result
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
                await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait before fetching result
                result = await getResult();
            } while (result.status.id < 3); // Wait until execution is complete

            // Step 3: Display Output
            if (result.status.id === 3) {
                toast.success("Code executed successfully!", { position: "top-center" });
                confetti({
                    particleCount: 150,
                    spread: 100,
                    origin: { y: 0.6 },
                });
                console.log("Output:", result.stdout);
            } else {
                toast.error("Test Case Failed ❌", { position: "top-center" });
            }
        } catch (error) {
            toast.error("Error submitting code", { position: "top-center" });
            console.error(error);
        }
    };

    // Update CodeMirror based on the selected language
    const getCodeMirrorExtension = () => {
        return languageMap[language as keyof typeof languageMap]?.extension || javascript();
    };

    // Sync stored code when problem or user changes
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

    return (
        <div className="flex flex-col bg-dark-layer-1 relative overflow-x-hidden">
            {/* Preference Navigation */}
            <PreferenceNav settings={settings} setSettings={setSettings} setLanguage={setLanguage} />

            <Split className="h-[calc(100vh-94px)]" direction="vertical" sizes={[60, 40]} minSize={60}>
                <div className="w-full overflow-auto">
                    {/* Code Editor */}
                    <CodeMirror
                        value={userCode}
                        theme={vscodeDark}
                        onChange={onChange}
                        extensions={[getCodeMirrorExtension()]} // Updated for dynamic language support
                        style={{ fontSize: settings.fontSize }}
                    />
                </div>

                <div className="w-full px-5 overflow-auto">
                    { <div className="flex space-x-2">
                        {problem.TestCases.map((TestCases, index) => (
                            <button
                                key={index}
                                onClick={() => setActiveTestCaseId(index)}
                                className={`px-4 py-2 rounded-md ${activeTestCaseId === index ? "bg-gray-600" : "bg-gray-800"}`}
                            >
                                Case {index + 1}
                            </button>
                        ))}
                    </div> }

                    {/* Display Test Case */}
                    { <div className="mt-4 bg-gray-800 p-4 rounded-lg">
                        <div className="text-white">
                            <strong>Input:</strong> {problem.TestCases[activeTestCaseId]}
                        </div>
                        <div className="text-white">
                            <strong>Output:</strong> {problem.TestCases[activeTestCaseId]}
                        </div>
                    </div> }

                    {/* Submit Button */}
                    <EditorFooter handleSubmit={handleSubmit} />
                </div>
            </Split>
        </div>
    );
};

export default Playground;

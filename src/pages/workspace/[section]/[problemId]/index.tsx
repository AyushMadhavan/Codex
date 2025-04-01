// src/pages/workspace/[section]/[problemId]/index.tsx
/*"use client";

import { db } from "@/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Workspace from "@/components/Workspace/Workspace";
import { WorkspaceProblem } from "@/utils/types/problem";

const WorkspacePage = () => {
  const router = useRouter();
  const { section, problemId } = router.query;
  const [problem, setProblem] = useState<WorkspaceProblem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblem = async () => {
      if (typeof section !== "string" || typeof problemId !== "string") {
        console.error("Invalid section or problemId");
        setLoading(false);
        return;
      }

      try {
        const problemRef = doc(db, "Sections", section, "problems", problemId);
        const problemSnap = await getDoc(problemRef);

        if (problemSnap.exists()) {
          const data = problemSnap.data();
          const testCases = JSON.parse(data.Testcase || "[]");

          const problemData: WorkspaceProblem = {
            id: data.Id || problemSnap.id,
            title: data.Title,
            difficulty: data.Difficulty,
            description: data.Description,
            problemStatement: data.Description,
            examples: testCases.map((test: any, index: number) => ({
              id: index + 1,
              inputText: test.input || test.Input || "No input provided",
              outputText: test.Output || test.output || "No output provided",
              explanation: "",
              img: undefined,
            })),
            constraints: "",
            testcase: testCases,
            starterCode: {
              javascript: "// Write your solution here",
              python: "# Write your solution here",
              java: "// Write your solution here",
              c: "// Write your solution here",
              cpp: "// Write your solution here",
            },
          };
          setProblem(problemData);
        } else {
          console.error("Problem not found in Firestore");
        }
      } catch (error) {
        console.error("Error fetching problem:", error);
      } finally {
        setLoading(false);
      }
    };

    if (router.isReady) {
      fetchProblem();
    }
  }, [router.isReady, section, problemId]);

  if (loading) {
    return <div className="text-white text-center">Loading problem...</div>;
  }

  if (!problem) {
    return <div className="text-white text-center">Problem not found</div>;
  }

  return <Workspace problem={problem} />;
};

export default WorkspacePage;*/
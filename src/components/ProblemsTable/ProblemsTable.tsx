"use client";

import { db } from "@/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import Workspace from "../Workspace/Workspace";
import { DBProblem } from "@/utils/types/problem";
import dynamic from "next/dynamic";

// Dynamically import Lottie with SSR disabled
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

import animationData from "./../../amimation/a.json";

interface ProblemsTableProps {
  section: string;
}

const ProblemsTable: React.FC<ProblemsTableProps> = ({ section }) => {
  const [problems, setProblems] = useState<DBProblem[]>([]);
  const [loading, setLoading] = useState(true); // Tracks data fetching
  const [minimumDelayElapsed, setMinimumDelayElapsed] = useState(false); // Tracks 5-second delay
  const [selectedProblem, setSelectedProblem] = useState<{
    problem: DBProblem;
    section: string;
  } | null>(null);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  useEffect(() => {
    // Fetch problems from Firestore
    const fetchProblems = async () => {
      try {
        const problemsCollection = collection(db, "Sections", section, "problems");
        const snapshot = await getDocs(problemsCollection);

        const problemsData = snapshot.docs.map((doc) => {
          const data = doc.data();
          const problemData: DBProblem = {
            Id: doc.id,
            Title: data.Title || "No Title",
            Difficulty: data.Difficulty || "Unknown",
            Description: data.Description || "No description available",
            TestCases: data.TestCases || [],
            outputs: data.ExpectedOutputs || [],
            Explanations: data.Explanations || [],
            Constraints: data.Constraints || [],
            starterCode: data.starterCode || "",
            Example: data.Example || [],
          };

          console.log(`Problem ID ${doc.id}:`, problemData);
          return problemData;
        });

        // Sort problems by difficulty: Easy -> Medium -> Hard
        const sortedProblems = problemsData.sort((a, b) => {
          const difficultyOrder: { [key: string]: number } = {
            Easy: 1,
            Medium: 2,
            Hard: 3,
            Unknown: 4,
          };

          const orderA = difficultyOrder[a.Difficulty] || 4;
          const orderB = difficultyOrder[b.Difficulty] || 4;

          return orderA - orderB;
        });

        setProblems(sortedProblems);
      } catch (error) {
        console.error("Error fetching problems:", error);
      } finally {
        setLoading(false); // Data fetching is complete
      }
    };

    // Start fetching problems
    fetchProblems();

    // Set a 5-second minimum delay
    const delayTimer = setTimeout(() => {
      setMinimumDelayElapsed(true); // 5 seconds have passed
    }, 2000);

    // Cleanup the timer on component unmount
    return () => clearTimeout(delayTimer);
  }, [section]);

  // Show loading state if either the data is still loading OR the 5-second delay hasn't elapsed
  if (loading || !minimumDelayElapsed) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-48 h-48">
          <Lottie animationData={animationData} loop={true} />
        </div>
      </div>
    );
  }

  if (selectedProblem) {
    return <Workspace problem={selectedProblem.problem} section={selectedProblem.section} />;
  }

  return (
    <div className="relative w-full flex justify-center mt-10">
      <table className="text-sm text-left text-gray-500 max-w-4xl w-full">
        <tbody>
          {problems.map((problem, idx) => {
            const difficultyColor =
              problem.Difficulty === "Easy"
                ? "text-dark-green-s"
                : problem.Difficulty === "Medium"
                ? "text-dark-yellow"
                : "text-dark-pink";

            const isHovered = hoveredRow === problem.Id;

            return (
              <tr
                key={problem.Id}
                className={`problem-row transition-all duration-300 rounded-lg ${
                  idx % 2 === 1 ? "bg-dark-layer-1 text-[#abe4ed]" : "bg-dark-layer-2"
                } ${isHovered ? "z-10" : ""} ${
                  hoveredRow && !isHovered ? "blur" : ""
                }`}
                onMouseEnter={() => setHoveredRow(problem.Id)}
                onMouseLeave={() => setHoveredRow(null)}
                onFocus={() => setHoveredRow(problem.Id)}
                onBlur={() => setHoveredRow(null)}
                tabIndex={0}
              >
                <td className="px-6 py-4 text-white">{idx + 1}</td>
                <td
                  className="px-6 py-4 hover:text-blue-600 cursor-pointer"
                  onClick={() => setSelectedProblem({ problem, section })}
                >
                  {problem.Title}
                </td>
                <td className={`px-6 py-4`}>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${difficultyColor} ${
                      problem.Difficulty === "Easy"
                        ? "bg-green-500/20"
                        : problem.Difficulty === "Medium"
                        ? "bg-yellow-500/20"
                        : "bg-pink-500/20"
                    }`}
                  >
                    {problem.Difficulty}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ProblemsTable;
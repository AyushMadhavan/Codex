"use client";

import { db } from "@/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { BsCheckCircle } from "react-icons/bs";
import Workspace from "../Workspace/Workspace";
import { DBProblem } from "@/utils/types/problem";

interface ProblemsTableProps {
  section: string;
}

const ProblemsTable: React.FC<ProblemsTableProps> = ({ section }) => {
  const [problems, setProblems] = useState<DBProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProblem, setSelectedProblem] = useState<{ problem: DBProblem; section: string } | null>(null);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const problemsCollection = collection(db, "Sections", section, "problems");
        const snapshot = await getDocs(problemsCollection);

        const problemsData = snapshot.docs.map((doc) => {
          const problemData = {
            Id: doc.id,
            Title: doc.data().Title || "No Title",
            Difficulty: doc.data().Difficulty || "Unknown",
            Description: doc.data().Description || "No description available",
            TestCases: doc.data().TestCases || [],
            starterCode: doc.data().starterCode || "",
          };

          // Log the test cases for each problem in the console
          console.log(`Test Cases for Problem ID ${doc.id}:`, problemData.TestCases);

          return problemData;
        });

        setProblems(problemsData);
      } catch (error) {
        console.error("Error fetching problems:", error);
      }

      setLoading(false);
    };

    fetchProblems();
  }, [section]);

  if (loading) {
    return <p className="text-center text-white">Loading problems...</p>;
  }

  if (selectedProblem) {
    return <Workspace problem={selectedProblem.problem} section={selectedProblem.section} />;
  }

  return (
    <tbody>
      {problems.map((problem, idx) => {
        const difficultyColor =
          problem.Difficulty === "Easy"
            ? "text-dark-green-s"
            : problem.Difficulty === "Medium"
            ? "text-dark-yellow"
            : "text-dark-pink";

        return (
          <tr
            key={problem.Id}
            className={idx % 2 === 1 ? "bg-dark-layer-1 text-[#abe4ed]" : ""}
          >
            <th className="px-2 py-4 font-medium whitespace-nowrap text-dark-green-s">
              <BsCheckCircle />
            </th>
            <td
              className="px-6 py-4 hover:text-blue-600 cursor-pointer"
              onClick={() => setSelectedProblem({ problem, section })}
            >
              {problem.Title}
            </td>
            <td className={`px-6 py-4 ${difficultyColor}`}>{problem.Difficulty}</td>
            <td className="px-6 py-4"></td>
          </tr>
        );
      })}
    </tbody>
  );
};

export default ProblemsTable;

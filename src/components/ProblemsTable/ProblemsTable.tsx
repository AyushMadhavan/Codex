"use client"; // Ensure this is a client component

import { db } from "@/firebaseConfig"; // Ensure Firebase is configured
import { collection, getDocs } from "firebase/firestore";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { BsCheckCircle } from "react-icons/bs";

interface Problem {
  id: string;
  title: string;
  difficulty: string;
}

interface ProblemsTableProps {
  section: string; // Accept section as a prop
  setLoadingProblems?: (loading: boolean) => void;
}

const ProblemsTable: React.FC<ProblemsTableProps> = ({ section, setLoadingProblems }) => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblems = async () => {
      if (setLoadingProblems) setLoadingProblems(true);

      try {
        // Fetch problems dynamically from the selected section
        const problemsCollection = collection(db, "Sections", section, "problems");
        const snapshot = await getDocs(problemsCollection);

        const problemsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          title: doc.data().Title, 
          difficulty: doc.data().Difficulty,
        }));

        setProblems(problemsData);
      } catch (error) {
        console.error("Error fetching problems:", error);
      }

      setLoading(false);
      if (setLoadingProblems) setLoadingProblems(false);
    };

    fetchProblems();
  }, [section, setLoadingProblems]); // Re-run when section changes

  if (loading) {
    return <p className="text-center text-white">Loading problems...</p>;
  }

  return (
    <tbody>
      {problems.map((doc, idx) => {
        const difficultyColor =
          doc.difficulty === "Easy"
            ? "text-dark-green-s"
            : doc.difficulty === "Medium"
            ? "text-dark-yellow"
            : "text-dark-pink";

        return (
          <tr className={`${idx % 2 === 1 ? "bg-dark-layer-1 text-[#abe4ed]" : ""}`} key={doc.id}>
            <th className="px-2 py-4 font-medium whitespace-nowrap text-dark-green-s">
             
            </th>
            <td className="px-6 py-4">
              <Link className="hover:text-blue-600 cursor-pointer" href={`/problems/${doc.id}`}>
                {doc.title}
              </Link>
            </td>
            <td className={`px-6 py-4 ${difficultyColor}`}>{doc.difficulty}</td>
            <td className="px-6 py-4"></td>
          </tr>
        );
      })}
    </tbody>
  );
};

export default ProblemsTable;

// components > ProblemsTable.tsx
import { problems } from "@/mockProblems/problems";
import Link from "next/link";
import React, { useEffect } from "react";
import { BsCheckCircle } from "react-icons/bs";

interface ProblemsTableProps {
  setLoadingProblems?: (loading: boolean) => void;
}

const ProblemsTable: React.FC<ProblemsTableProps> = ({ setLoadingProblems }) => {
  useEffect(() => {
    if (setLoadingProblems) {
      setLoadingProblems(true);
      setTimeout(() => setLoadingProblems(false), 2000); // Simulating loading
    }
  }, [setLoadingProblems]);

  return (
    <tbody className="text-">
      {problems.map((doc, idx) => {
        const difficultyColor =
          doc.difficulty === "Easy"
            ? "text-dark-green-s"
            : doc.difficulty === "Medium"
            ? "text-dark-yellow"
            : "text-dark-pink";

        return (
          <tr
            className={`${idx % 2 === 1 ? "bg-dark-layer-1 text-[#abe4ed]" : ""}`}
            key={doc.id}
          >
            <th className="px-2 py-4 font-medium whitespace-nowrap text-dark-green-s">
              <BsCheckCircle fontSize={"18"} width="18" />
            </th>
            <td className="px-6 py-4">
              <Link className="hover:text-blue-600 cursor-pointer" href={`/problems/${doc.id}`}>
                {doc.title}
              </Link>
            </td>
            <td className={`px-6 py-4 ${difficultyColor}`}>{doc.difficulty}</td>
            <td className="px-6 py-4">{doc.category}</td>
            <td className="px-6 py-4"></td>
          </tr>
        );
      })}
    </tbody>
  );
};

export default ProblemsTable;

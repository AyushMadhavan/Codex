import React, { useEffect, useState } from "react"
import { db } from "@/firebaseConfig"
import { collection, getDocs } from "firebase/firestore"
import Link from "next/link"
import { BsCheckCircle } from "react-icons/bs"

interface Problem {
    id: string;
    title: string;
    difficulty: string;
    category: string;
}

interface ProblemsTableProps {
    selectedSection: string;  // Section to fetch data from
}

const ProblemsTable: React.FC<ProblemsTableProps> = ({ selectedSection }) => {
    const [problems, setProblems] = useState<Problem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProblems = async () => {
            setLoading(true);
            try {
                const querySnapshot = await getDocs(collection(db, "sections", selectedSection, "problems"));
                const fetchedProblems: Problem[] = [];
                querySnapshot.forEach((doc) => {
                    fetchedProblems.push({ id: doc.id, ...doc.data() } as Problem);
                });
                setProblems(fetchedProblems);
            } catch (error) {
                console.error("Error fetching problems:", error);
            }
            setLoading(false);
        };

        fetchProblems();
    }, [selectedSection]);

    if (loading) return <div>Loading problems...</div>;

    return (
        <div>
            <h2 className="text-xl font-bold mb-4">
            {selectedSection ? selectedSection.replace("_", " ") : "Problems"}
            </h2>
            <table className="w-full mt-4">
                <thead>
                    <tr>
                        <th>Status</th>
                        <th>Title</th>
                        <th>Difficulty</th>
                        <th>Category</th>
                    </tr>
                </thead>
                <tbody>
                    {problems.map((doc, idx) => {
                        const difficultyColor = 
                            doc.difficulty === "Easy" ? "text-dark-green-s" 
                            : doc.difficulty === "Medium" ? "text-dark-yellow" 
                            : "text-dark-pink"

                        return (
                            <tr key={doc.id} className={`${idx % 2 === 1 ? "bg-dark-layer-1 text-[#abe4ed]" : ""}`}>
                                <th className="px-2 py-4 font-medium whitespace-nowrap text-dark-green-s">
                                    <BsCheckCircle fontSize={"18"} width="18" />
                                </th>
                                <td className="px-6 py-4">
                                    <Link className="hover:text-blue-600 cursor-pointer" href={`/problems/${doc.id}`}>
                                        {doc.title}
                                    </Link>
                                </td>
                                <td className={`px-6 py-4 ${difficultyColor}`}>
                                    {doc.difficulty}
                                </td>
                                <td className="px-6 py-4">
                                    {doc.category}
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

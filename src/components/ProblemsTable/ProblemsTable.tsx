"use client";

import { db } from "@/firebaseConfig";
import { collection, getDocs, doc, getDoc, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import Workspace from "../Workspace/Workspace";
import { DBProblem } from "@/utils/types/problem";
import dynamic from "next/dynamic";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/firebaseConfig";
import { motion, AnimatePresence } from "framer-motion";

// Dynamically import Lottie with SSR disabled
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

import animationData from "./../../amimation/a.json";

interface ProblemsTableProps {
  section: string;
  goBack: () => void;
}

interface UserStats {
  userId: string;
  email: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
}

const ProblemsTable: React.FC<ProblemsTableProps> = ({ section, goBack }) => {
  const [problems, setProblems] = useState<DBProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [minimumDelayElapsed, setMinimumDelayElapsed] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<{
    problem: DBProblem;
    section: string;
  } | null>(null);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [user] = useAuthState(auth);
  const [solvedProblems, setSolvedProblems] = useState<Set<string>>(new Set());
  const [currentUserStats, setCurrentUserStats] = useState<UserStats | null>(null);

  // Create user document in Firestore if it doesn't exist
  useEffect(() => {
    if (user) {
      const createUserInFirestore = async () => {
        try {
          await setDoc(doc(db, "users", user.uid), {
            email: user.email || "Unknown User",
            createdAt: new Date(),
          });
          console.log("User created in Firestore:", user.uid);
        } catch (error) {
          console.error("Error creating user in Firestore:", error);
        }
      };
      createUserInFirestore();
    }
  }, [user]);

  // Fetch problems and solved problems
  useEffect(() => {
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
          return problemData;
        });

        const sortedProblems = problemsData.sort((a, b) => {
          const difficultyOrder: { [key: string]: number } = {
            Easy: 1,
            Medium: 2,
            Hard: 3,
            Unknown: 4,
          };
          return (difficultyOrder[a.Difficulty] || 4) - (difficultyOrder[b.Difficulty] || 4);
        });

        console.log("Fetched problems:", sortedProblems); // Debug log
        setProblems(sortedProblems);
      } catch (error) {
        console.error("Error fetching problems:", error);
      }
    };

    const fetchSolvedProblems = async () => {
      if (!user) {
        setSolvedProblems(new Set());
        return;
      }

      try {
        const solvedProblemsRef = collection(db, "users", user.uid, "solvedProblems");
        const snapshot = await getDocs(solvedProblemsRef);
        const solvedSet = new Set<string>();

        snapshot.forEach((doc) => {
          const data = doc.data();
          console.log("Solved problem data:", data); // Debug log
          if (data.section === section) {
            solvedSet.add(data.problemId);
          }
        });

        console.log("Solved problems:", Array.from(solvedSet)); // Debug log
        setSolvedProblems(solvedSet);
      } catch (error) {
        console.error("Error fetching solved problems:", error);
      }
    };

    const loadData = async () => {
      await Promise.all([fetchProblems(), fetchSolvedProblems()]);
      setLoading(false);
    };

    loadData();

    const delayTimer = setTimeout(() => {
      setMinimumDelayElapsed(true);
    }, 2000);

    return () => clearTimeout(delayTimer);
  }, [section, user]);

  // Fetch current user's stats after problems are loaded
  useEffect(() => {
    const fetchUserStats = async () => {
      if (problems.length === 0 || !user) return; // Wait until problems are loaded and user is authenticated

      try {
        const userId = user.uid;
        const userDocRef = doc(db, "users", userId);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
          console.log("User document does not exist in Firestore");
          return;
        }

        const userData = userDoc.data();
        const email = userData.email || "Unknown User";

        const solvedProblemsRef = collection(db, "users", userId, "solvedProblems");
        const solvedSnapshot = await getDocs(solvedProblemsRef);

        let easySolved = 0;
        let mediumSolved = 0;
        let hardSolved = 0;

        solvedSnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.section === section) {
            const problem = problems.find((p) => p.Id === data.problemId);
            if (problem) {
              if (problem.Difficulty === "Easy") easySolved++;
              else if (problem.Difficulty === "Medium") mediumSolved++;
              else if (problem.Difficulty === "Hard") hardSolved++;
            }
          }
        });

        const totalSolved = easySolved + mediumSolved + hardSolved;

        const userStat: UserStats = {
          userId,
          email,
          totalSolved,
          easySolved,
          mediumSolved,
          hardSolved,
        };

        console.log("Current user stats:", userStat); // Debug log
        setCurrentUserStats(userStat);
      } catch (error) {
        console.error("Error fetching user stats:", error);
      }
    };

    fetchUserStats();
  }, [problems, section, user]);

  if (loading || !minimumDelayElapsed) {
    return (
      <div className="flex items-center justify-center h-screen ">
        <div className="w-48 h-48">
          <Lottie animationData={animationData} loop={true} />
        </div>
      </div>
    );
  }

  if (selectedProblem) {
    return <Workspace problem={selectedProblem.problem} section={selectedProblem.section} goBack={() => setSelectedProblem(null)} />;
  }

  // Calculate total problems by difficulty for the graphical representation
  const totalEasy = problems.filter(p => p.Difficulty === "Easy").length;
  const totalMedium = problems.filter(p => p.Difficulty === "Medium").length;
  const totalHard = problems.filter(p => p.Difficulty === "Hard").length;

  return (
    <>
      <button
        onClick={goBack} // Call goBack to reset to problem list
        className="absolute top-4 left-4 bg-transparent text-white text-lg px-4 py-2 rounded-md hover:bg-gray-600/20 transition"
      >
   <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" className="bi bi-arrow-left-circle" viewBox="0 0 16 16">
  <path fill-rule="evenodd" d="M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8m15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-4.5-.5a.5.5 0 0 1 0 1H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5z"/>
</svg>
      </button>
      <div className="flex w-full mt-10">
        {/* Problem List */}
        <div className="relative flex-1 flex justify-center">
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
                const isSolved = solvedProblems.has(problem.Id);

                return (
                  <tr
                    key={problem.Id}
                    className={`problem-row transition-all duration-250 rounded-lg ${
                      idx % 2 === 1 ? "bg-dark-layer-1 text-[#abe4ed]" : "bg-dark-layer-2"
                    } ${isHovered ? "scale-105 z-10" : "scale-100"}`}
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
                    <td className="px-6 py-4">
                      {isSolved && <span className="text-green-400">✓</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Problem Completion Board */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-1/4 max-h-[35vh] overflow-y-auto bg-dark-layer-2 p-6 rounded-lg shadow-lg ml-6 overflow-y-hidden"
        >
          <h2 className="text-xl font-semibold text-white mb-4">Current Progress</h2>

          {/* Current User's Solved Problems Summary */}
          {currentUserStats ? (
            <div className="mb-6 p-4 bg-dark-layer-1 rounded-lg">
              <div className="space-y-4">
                {/* Easy Problems Bar */}
                <div>
                  <div className="flex items-center justify-between text-sm text-gray-300">
                    <span>Easy ({currentUserStats.easySolved}/{totalEasy})</span>
                    <span>{currentUserStats.easySolved}</span>
                  </div>
                  <motion.div
                    className="h-3 bg-green-500/20 rounded-full overflow-hidden"
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentUserStats.easySolved / totalEasy) * 100}%` }}
                    transition={{ duration: 1 }}
                  >
                    <div className="h-full bg-green-500"></div>
                  </motion.div>
                </div>

                {/* Medium Problems Bar */}
                <div>
                  <div className="flex items-center justify-between text-sm text-gray-300">
                    <span>Medium ({currentUserStats.mediumSolved}/{totalMedium})</span>
                    <span>{currentUserStats.mediumSolved}</span>
                  </div>
                  <motion.div
                    className="h-3 bg-yellow-500/20 rounded-full overflow-hidden"
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentUserStats.mediumSolved / totalMedium) * 100}%` }}
                    transition={{ duration: 1 }}
                  >
                    <div className="h-full bg-yellow-500"></div>
                  </motion.div>
                </div>

                {/* Hard Problems Bar */}
                <div>
                  <div className="flex items-center justify-between text-sm text-gray-300">
                    <span>Hard ({currentUserStats.hardSolved}/{totalHard})</span>
                    <span>{currentUserStats.hardSolved}</span>
                  </div>
                  <motion.div
                    className="h-3 bg-pink-500/20 rounded-full overflow-hidden"
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentUserStats.hardSolved / totalHard) * 100}%` }}
                    transition={{ duration: 1 }}
                  >
                    <div className="h-full bg-pink-500"></div>
                  </motion.div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-400">No stats available yet.</p>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default ProblemsTable;
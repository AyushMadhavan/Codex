"use client";

import { db } from "@/firebaseConfig"; // Adjust path to your Firebase config
import { collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/firebaseConfig"; // Adjust path to your Firebase config
import { motion } from "framer-motion";
import Topbar from "@/components/Topbar/Topbar"; // Import the Topbar component

// Dynamically import Lottie with SSR disabled for loading animation
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
import animationData from "@/amimation/a.json"; // Adjust path due to location

interface LeaderboardEntry {
  userId: string;
  email: string;
  totalSolved: number;
}

interface LeaderboardProps {
  goBack?: () => void; // Optional: For navigation back to previous page
}

const Leaderboard: React.FC<LeaderboardProps> = ({ goBack }) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [minimumDelayElapsed, setMinimumDelayElapsed] = useState(false);
  const [user] = useAuthState(auth); // Current authenticated user (optional)
  const [clickedRank, setClickedRank] = useState<number | null>(null); // Track clicked rank

  // Fetch leaderboard data from Firestore
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const usersCollection = collection(db, "users");
        const usersSnapshot = await getDocs(usersCollection);
        const leaderboardData: LeaderboardEntry[] = [];

        for (const userDoc of usersSnapshot.docs) {
          const userId = userDoc.id;
          const userData = userDoc.data();
          const email = userData.email || "Unknown User";

          const solvedProblemsRef = collection(db, "users", userId, "solvedProblems");
          const solvedSnapshot = await getDocs(solvedProblemsRef);
          const totalSolved = solvedSnapshot.size;

          leaderboardData.push({ userId, email, totalSolved });
        }

        const sortedLeaderboard = leaderboardData.sort((a, b) => b.totalSolved - a.totalSolved);
        setLeaderboard(sortedLeaderboard);
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();

    // Set a minimum delay of 2 seconds for the loading animation
    const delayTimer = setTimeout(() => {
      setMinimumDelayElapsed(true);
    }, 2000);

    // Cleanup the timer on unmount
    return () => clearTimeout(delayTimer);
  }, []);

  // Handle rank click
  const handleRankClick = (index: number) => {
    setClickedRank(index);
    // Reset the clicked state after animation duration (e.g., 0.6s)
    setTimeout(() => setClickedRank(null), 600);
  };

  if (loading || !minimumDelayElapsed) {
    return (
      <div className="flex items-center justify-center h-screen bg-[url('/bg.png')] bg-cover bg-center">
        <div className="w-48 h-48">
          <Lottie animationData={animationData} loop={true} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[url('/bg.png')] bg-cover bg-center text-white">
      {/* Include the Topbar */}
      <Topbar problemPage={false} />

      {/* Leaderboard Title */}
      <h1 className="text-4xl font-bold text-center mt-16 mb-10 text-white drop-shadow-lg">
        CodeX Leaderboard
      </h1>

      {/* Leaderboard Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto bg-gray-800 rounded-lg shadow-lg overflow-hidden"
      >
        <table className="w-full text-sm text-gray-300">
          <thead className="bg-[#093c3f] text-white">
            <tr>
              <th className="px-6 py-3 text-center">Rank</th>
              <th className="px-6 py-3 text-center">User</th>
              <th className="px-6 py-3 text-center">Problems Solved</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((entry, index) => {
              // Olympic medal colors for top 3
              let rankStyle = "bg-blue-500"; // Default for ranks 4+
              let textColor = "text-white";
              let glowColor = "rgba(59, 130, 246, 0.5)"; // Blue glow for default
              if (index === 0) {
                rankStyle = "bg-gradient-to-b from-yellow-400 to-yellow-600 border-yellow-700"; // Gold
                textColor = "text-gray-900";
                glowColor = "rgba(245, 186, 11, 0.95)"; // Gold glow
              } else if (index === 1) {
                rankStyle = "bg-gradient-to-b from-gray-400 to-gray-600 border-gray-700"; // Silver
                textColor = "text-gray-900";
                glowColor = "rgba(156, 163, 175, 0.5)"; // Silver glow
              } else if (index === 2) {
                rankStyle = "bg-gradient-to-b from-orange-400 to-orange-600 border-orange-700"; // Bronze
                textColor = "text-gray-900";
                glowColor = "rgba(120, 53, 5, 0.5)"; // Bronze glow
              }

              return (
                <motion.tr
                  key={entry.userId}
                  className="bg-gray-700 border-b border-gray-600 cursor-pointer"
                  whileHover={{
                    scale: 1.02,
                    backgroundColor: "rgba(37, 99, 235, 0.2)", // blue-600/20
                    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                  }}
                  transition={{ duration: 0.2 }}
                  onClick={() => handleRankClick(index)}
                >
                  <td className="px-6 py-4 flex justify-center">
                    <motion.span
                      className={`w-8 h-8 ${rankStyle} rounded-full flex items-center justify-center ${textColor} font-bold border-2`}
                      animate={
                        clickedRank === index
                          ? {
                              y: [-10, 0], // Pop up and settle
                              scale: [1, 1.3, 1], // Grow and shrink
                              boxShadow: [
                                `0 0 0 0 ${glowColor}`,
                                `0 0 15px 5px ${glowColor}`,
                                `0 0 0 0 ${glowColor}`,
                              ], // Glow effect
                            }
                          : {}
                      }
                      transition={{ duration: 0.6, ease: "easeInOut" }}
                    >
                      {index + 1}
                    </motion.span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {entry.email}
                    {user && user.uid === entry.userId && (
                      <span className="ml-2 text-green-400 text-xs">(You)</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">{entry.totalSolved}</td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </motion.div>

      {leaderboard.length === 0 && (
        <p className="text-center text-gray-400 mt-6">No leaderboard data available yet.</p>
      )}
    </div>
  );
};

export default Leaderboard;
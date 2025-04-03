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
      <div className="flex items-center justify-center h-screen bg-[url('/bg.png')]">
        <div className="w-48 h-48">
          <Lottie animationData={animationData} loop={true} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[url('/bg.png')]  text-white">
      {/* Include the Topbar */}
      <Topbar problemPage={false} />

      {/* Leaderboard Title */}
      <div className="flex items-center justify-center mt-16 mb-10">
  <h1 className="text-5xl font-bold text-white drop-shadow-lg mr-3">
    LeaderBoard
  </h1>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="40"
    height="40"
    fill="currentColor"
    className="bi bi-trophy text-yellow-400 drop-shadow-lg"
    viewBox="0 0 16 16"
  >
    <path d="M2.5.5A.5.5 0 0 1 3 0h10a.5.5 0 0 1 .5.5q0 .807-.034 1.536a3 3 0 1 1-1.133 5.89c-.79 1.865-1.878 2.777-2.833 3.011v2.173l1.425.356c.194.048.377.135.537.255L13.3 15.1a.5.5 0 0 1-.3.9H3a.5.5 0 0 1-.3-.9l1.838-1.379c.16-.12.343-.207.537-.255L6.5 13.11v-2.173c-.955-.234-2.043-1.146-2.833-3.012a3 3 0 1 1-1.132-5.89A33 33 0 0 1 2.5.5m.099 2.54a2 2 0 0 0 .72 3.935c-.333-1.05-.588-2.346-.72-3.935m10.083 3.935a2 2 0 0 0 .72-3.935c-.133 1.59-.388 2.885-.72 3.935M3.504 1q.01.775.056 1.469c.13 2.028.457 3.546.87 4.667C5.294 9.48 6.484 10 7 10a.5.5 0 0 1 .5.5v2.61a1 1 0 0 1-.757.97l-1.426.356a.5.5 0 0 0-.179.085L4.5 15h7l-.638-.479a.5.5 0 0 0-.18-.085l-1.425-.356a1 1 0 0 1-.757-.97V10.5A.5.5 0 0 1 9 10c.516 0 1.706-.52 2.57-2.864.413-1.12.74-2.64.87-4.667q.045-.694.056-1.469z" />
  </svg>
</div>
      
      

      {/* Leaderboard List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto  p-5"
      >
        {leaderboard.map((entry, index) => {
          // Styling for top ranks
          let rankStyle = "bg-blue-600"; // Default for ranks 4+
          let glowColor = "rgba(59, 130, 246, 0.5)"; // Blue glow for default
          if (index === 0) {
            rankStyle = "bg-gradient-to-r from-yellow-400 to-yellow-600"; // Gold
            glowColor = "rgba(245, 186, 11, 0.95)"; // Gold glow
          } else if (index === 1) {
            rankStyle = "bg-gradient-to-r from-gray-400 to-gray-600"; // Silver
            glowColor = "rgba(156, 163, 175, 0.5)"; // Silver glow
          } else if (index === 2) {
            rankStyle = "bg-gradient-to-r from-orange-400 to-orange-600"; // Bronze
            glowColor = "rgba(120, 53, 5, 0.5)"; // Bronze glow
          }

          return (
            <motion.div
              key={entry.userId}
              className="flex items-center bg-gray-800 bg-opacity-70 rounded-lg shadow-lg mb-4 p-4 cursor-pointer"
              whileHover={{
                scale: 1.02,
                backgroundColor: "rgba(37, 99, 235, 0.3)",
                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.2)",
              }}
              transition={{ duration: 0.2 }}
              onClick={() => handleRankClick(index)}
            >
              {/* Rank Number */}
              <motion.span
                className={`w-10 h-10 ${rankStyle} rounded-full flex items-center justify-center text-white font-bold text-lg mr-4`}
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

              {/* User Info */}
              <div className="flex-1">
                <p className="text-lg font-semibold text-white uppercase">
                  {entry.email.split("@")[0]}{" "}
                  {user && user.uid === entry.userId && (
                    <span className="ml-2 text-green-400 text-xs">(You)</span>
                  )}
                </p>
              </div>

              {/* Problems Solved (Styled like Goals) */}
              <div className="text-right">
                <p className="text-3xl font-bold text-yellow-400 drop-shadow-lg">
                  {entry.totalSolved}
                </p>
                <p className="text-sm text-gray-400 uppercase">Problems Solved</p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {leaderboard.length === 0 && (
        <p className="text-center text-gray-400 mt-6">No leaderboard data available yet.</p>
      )}
    </div>
  );
};

export default Leaderboard;
import { auth } from "@/firebase/firebase";
import Link from "next/link";
import React from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import Logout from "../Buttons/Logout";
import { useSetRecoilState } from "recoil";
import { authModalState } from "@/atoms/authModalAtom";
import Image from "next/image";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { BsList } from "react-icons/bs";
import { useRouter } from "next/router";
import { DBProblem } from "@/utils/types/problem";

type TopbarProps = {
  problemPage?: boolean;
  problems?: DBProblem[]; // Add problems prop
  currentProblemId?: string; // Add current problem ID prop
};

const Topbar: React.FC<TopbarProps> = ({ problemPage, problems = [], currentProblemId }) => {
  const [user] = useAuthState(auth);
  const setAuthModalState = useSetRecoilState(authModalState);
  const router = useRouter();

  const handleProblemChange = (isForward: boolean) => {
    if (!problems.length || !currentProblemId) return;

    // Find the current problem's index
    const currentIndex = problems.findIndex((problem) => problem.Id === currentProblemId);
    if (currentIndex === -1) return;

    const direction = isForward ? 1 : -1;
    const nextIndex = currentIndex + direction;

    // Handle wrapping around
    if (nextIndex < 0) {
      // Go to the last problem
      const lastProblem = problems[problems.length - 1];
      router.push(`/ProblemsTable?section=${router.query.section}&problem=${lastProblem.Id}`);
    } else if (nextIndex >= problems.length) {
      // Go to the first problem
      const firstProblem = problems[0];
      router.push(`/ProblemsTable?section=${router.query.section}&problem=${firstProblem.Id}`);
    } else {
      // Go to the next/previous problem
      const nextProblem = problems[nextIndex];
      router.push(`/ProblemsTable?section=${router.query.section}&problem=${nextProblem.Id}`);
    }
  };

  // Check if the current route is the Leaderboard page
  const isLeaderboardPage = router.pathname === "/LeaderBoard";

  return (
    <nav className="relative flex h-[50px] w-full shrink-0 items-center px-5 bg-[#093c3f] text-dark-gray-7">
      <div
        className={`flex items-center justify-start w-full ${
          !problemPage ? "max-w-[1200px] mx-auto" : ""
        }`}
      >
        <Link href="/" className="h-[50px]">
          <Image
            src="/logo-full.png"
            alt="Logo"
            height={60}
            width={60}
            className="w-auto h-auto"
          />
        </Link>
        {/* {problemPage && (
          <div className="flex items-center gap-4 flex-1 justify-center">
            <div
              className="flex items-center justify-center rounded bg-dark-fill-3 hover:bg-dark-fill-2 h-8 w-8 cursor-pointer"
              onClick={() => handleProblemChange(false)}
            >
              <FaChevronLeft />
            </div>
            <Link
              href={`/ProblemsTable?section=${router.query.section}`}
              className="flex items-center gap-2 font-medium max-w-[170px] text-dark-gray-8 cursor-pointer"
            >
              <div>
                <BsList />
              </div>
              <p>Problem List</p>
            </Link>
            <div
              className="flex items-center justify-center rounded bg-dark-fill-3 hover:bg-dark-fill-2 h-8 w-8 cursor-pointer"
              onClick={() => handleProblemChange(true)}
            >
              <FaChevronRight />
            </div>
          </div>
        )} */}

        <div className="flex items-center space-x-4 flex-1 justify-end">
          {!user && (
            <Link
              href="/auth"
              onClick={() =>
                setAuthModalState((prev) => ({
                  ...prev,
                  isOpen: true,
                  type: "login",
                }))
              }
            >
              <button
                className="relative bg-gradient-to-r from-[#2596be] to-[#6B8E23] text-white px-6 py-2 rounded-lg text-sm font-semibold shadow-md transition-all duration-300 ease-in-out hover:shadow-lg hover:scale-105 hover:from-[#6B8E23] hover:to-[#2596be] focus:outline-none focus:ring-2 focus:ring-[#2596be] focus:ring-opacity-50"
              >
                Sign in
              </button>
            </Link>
          )}
          {user && (
            <div className="cursor-pointer group relative">
              <Image
                src="/avatar.png"
                alt="Avatar"
                width={30}
                height={30}
                className="rounded-full"
              />
              <div
                className="absolute top-10 left-2/4 -translate-x-2/4 mx-auto bg-dark-layer-1 text-brand-orange p-2 rounded shadow-lg 
                z-40 group-hover:scale-100 scale-0 
                transition-all duration-300 ease-in-out"
              >
                <p className="text-sm">{user.email}</p>
              </div>
            </div>
          )}
          
          {user && !isLeaderboardPage && (
            <Link href="/LeaderBoard">
              <button
                className="relative bg-gradient-to-r from-[#2596be] to-[#6B8E23] text-white px-6 py-2 rounded-lg text-sm font-semibold shadow-md transition-all duration-300 ease-in-out hover:shadow-lg hover:scale-105 hover:from-[#6B8E23] hover:to-[#2596be] focus:outline-none focus:ring-2 focus:ring-[#2596be] focus:ring-opacity-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="13"
                  fill="currentColor"
                  className="bi bi-graph-up"
                  viewBox="0 0 16 16"
                >
                  <path
                    fillRule="evenodd"
                    d="M0 0h1v15h15v1H0zm14.817 3.113a.5.5 0 0 1 .07.704l-4.5 5.5a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61 4.15-5.073a.5.5 0 0 1 .704-.07"
                  />
                </svg>
              </button>
            </Link>
          )}
          {user && <Logout />}
        </div>
      </div>
    </nav>
  );
};

export default Topbar;
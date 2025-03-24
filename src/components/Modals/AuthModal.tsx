import { authModalState } from "@/atoms/authModalAtom";
import React, { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import Login from "./Login";
import ResetPassword from "./ResetPassword";
import Signup from "./Signup";
import { useRecoilValue, useSetRecoilState } from "recoil";

type AuthModalProps = {};

const AuthModal: React.FC<AuthModalProps> = () => {
  const authModal = useRecoilValue(authModalState);
  const closeModal = useCloseModal();

  return (
    <>
      <div
        className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-black bg-opacity-60"
        onClick={closeModal}
      ></div>
      <div
        className={`w-full sm:w-[450px] absolute flex justify-center items-center transition-all duration-500 ease-in-out ${
          authModal.isOpen ? "animate-expandFromButton" : "hidden"
        }`}
        style={{
          top: authModal.buttonPosition?.top || "50%",
          left: authModal.buttonPosition?.left || "50%",
          width: authModal.buttonPosition?.width || "450px",
          height: authModal.buttonPosition?.height || "auto",
          transform: authModal.buttonPosition
            ? "translate(0, 0)"
            : "translate(-50%, -50%)",
        }}
      >
        <div className="relative w-full h-full mx-auto flex items-center justify-center">
          <div className="bg-transparent rounded-lg shadow-2xl shadow-[#2596be]/30 relative w-full bg-gradient-to-b from-[#2596be]/50 via-[#2596be]/30 to-[#2596be]/50 mx-6 hover:shadow-[#2596be]/50 hover:scale-103">
            <div className="flex justify-end p-2">
              <button
                type="button"
                className="bg-transparent rounded-lg text-sm p-1.5 ml-auto inline-flex items-center hover:bg-gray-800 hover:text-white text-white"
                onClick={closeModal}
              >
                <IoClose className="h-5 w-5" />
              </button>
            </div>
            {authModal.type === "login" ? (
              <Login />
            ) : authModal.type === "register" ? (
              <Signup />
            ) : (
              <ResetPassword />
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes expandFromButton {
          0% {
            transform: translate(0, 0) scale(0.1);
            opacity: 0;
          }
          50% {
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 0.5;
          }
          100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
            top: 50%;
            left: 50%;
            width: 450px;
            height: auto;
          }
        }

        .animate-expandFromButton {
          animation: expandFromButton 0.5s ease-in-out forwards;
        }
      `}</style>
    </>
  );
};

export default AuthModal;

function useCloseModal() {
  const setAuthModal = useSetRecoilState(authModalState);

  const closeModal = () => {
    setAuthModal((prev) => ({ ...prev, isOpen: false, type: "login" }));
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  return closeModal;
}
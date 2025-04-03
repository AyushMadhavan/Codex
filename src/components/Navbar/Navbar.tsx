import { authModalState } from "@/atoms/authModalAtom";
import Image from "next/image";
import Link from "next/link";
import React, { useRef } from "react";
import { useSetRecoilState } from "recoil";

type NavbarProps = {};

const Navbar: React.FC<NavbarProps> = () => {
  const setAuthModalState = useSetRecoilState(authModalState);
  const signInButtonRef = useRef<HTMLButtonElement>(null);

  const handleClick = () => {
    if (signInButtonRef.current) {
      const rect = signInButtonRef.current.getBoundingClientRect();
      setAuthModalState((prev) => ({
        ...prev,
        isOpen: true,
        buttonPosition: {
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height,
        },
      }));
    }
  };

  return (
    <div className="flex items-center justify-between sm:px-12 px-2 md:px-24">
      <Link href="/" className="flex items-center justify-center h-20">
        <Image src="/logo.png" alt="CodeX" height={200} width={200} />
      </Link>
      <div className="flex items-center">
        <button
          ref={signInButtonRef}
          className="relative bg-gradient-to-r from-[#2596be] to-[#6B8E23] text-white px-6 py-2 rounded-lg text-sm font-semibold shadow-md transition-all duration-300 ease-in-out hover:shadow-lg hover:scale-105 hover:from-[#6B8E23] hover:to-[#2596be] focus:outline-none focus:ring-2 focus:ring-[#2596be] focus:ring-opacity-50"
          onClick={handleClick}
        >
          Sign In
        </button>
      </div>
    </div>
  );
};

export default Navbar;
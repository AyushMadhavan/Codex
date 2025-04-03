import { auth } from "@/firebase/firebase";
import React from "react";
import { useSignOut } from "react-firebase-hooks/auth";
import { FiLogOut } from "react-icons/fi";

const Logout: React.FC = () => {
	const [signOut, loading, error] = useSignOut(auth);

	const handleLogout = () => {
		signOut();
	};
	return (
		<button className='relative bg-gradient-to-r from-[#2596be] to-[#6B8E23] text-white px-6 py-2 rounded-lg text-sm font-semibold shadow-md transition-all duration-300 ease-in-out hover:shadow-lg hover:scale-105 hover:from-[#6B8E23] hover:to-[#2596be] focus:outline-none focus:ring-2 focus:ring-[#2596be] focus:ring-opacity-50' onClick={handleLogout}>
			<FiLogOut />
		</button>
	);
};
export default Logout;

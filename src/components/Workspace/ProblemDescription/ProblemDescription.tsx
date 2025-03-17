import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { firestore } from "@/firebase/firebase";
import { BsCheck2Circle } from "react-icons/bs";
import { db } from "@/firebaseConfig";
import { AiFillLike, AiFillDislike, AiOutlineLoading3Quarters, AiFillStar } from "react-icons/ai";
import { TiStarOutline } from "react-icons/ti";

type ProblemDescriptionProps = {
	Id: string;
	_solved: boolean;
};

const ProblemDescription: React.FC<ProblemDescriptionProps> = ({ Id, _solved }) => {
	const [problem, setProblem] = useState<any>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchProblem = async () => {
			console.log("Fetching problem for ID:", Id);
			if (!Id) {
				console.error("Error: problemId is undefined");
				return;
			}
	
			setLoading(true);
			try {
				const docRef = doc(firestore, "problems", Id);
				const docSnap = await getDoc(docRef);
	
				if (docSnap.exists()) {
					console.log("Fetched Problem Data:", docSnap.data());
					setProblem(docSnap.data());
				} else {
					console.error("Problem not found in Firestore");
				}
			} catch (error) {
				console.error("Error fetching problem:", error);
			}
			setLoading(false);
		};
	
		fetchProblem();
	}, [Id]);

	if (loading) return <p className="text-white">Loading problem...</p>;

	return (
		<div className="bg-dark-layer-1">
			{/* Problem Header */}
			<div className="flex h-11 w-full items-center pt-2 bg-dark-layer-2 text-white">
				<div className="bg-dark-layer-1 rounded-t-[5px] px-5 py-[10px] text-xs">Description</div>
			</div>

			{/* Problem Details */}
			<div className="px-5 py-4 h-[calc(100vh-94px)] overflow-y-auto">
				{/* Problem Title */}
				<h2 className="text-lg font-medium text-white">{problem.title}</h2>

				{/* Difficulty */}
				<span
					className={`${
						problem.difficulty === "Easy"
							? "bg-olive text-olive"
							: problem.difficulty === "Medium"
							? "bg-dark-yellow text-dark-yellow"
							: "bg-dark-pink text-dark-pink"
					} inline-block px-2.5 py-1 text-xs font-medium capitalize mt-2`}
				>
					{problem.difficulty}
				</span>

				{/* Solved Icon */}
				{_solved && (
					<BsCheck2Circle className="text-green-500 text-xl inline ml-4" />
				)}

				{/* Problem Description */}
				<div className="text-white text-sm mt-4">
					<div dangerouslySetInnerHTML={{ __html: problem.problemStatement }} />
				</div>

				{/* Constraints */}
				<div className="mt-6">
					<h3 className="text-white text-sm font-medium">Constraints:</h3>
					<ul className="text-white ml-5 list-disc">
						<div dangerouslySetInnerHTML={{ __html: problem.constraints }} />
					</ul>
				</div>
			</div>
		</div>
	);
};

export default ProblemDescription;

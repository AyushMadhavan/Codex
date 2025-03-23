export type Example = {
	id: number;
	inputText: string;
	outputText: string;
	explanation?: string;
	img?: string;
};

// local problem data
export type Problem = {
	id: string;
	Title: string;
	order: number;
	Discription: string;
	Difficulty: string;
	TestCases:string[];
	starterCode: string;
	
};

export type DBProblem = {
	Id: string;
	Title: string;
	Description: string;
	Difficulty: string;
	TestCases:string[];
	starterCode: string;
};

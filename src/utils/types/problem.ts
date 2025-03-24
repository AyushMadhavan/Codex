interface Example {
	input: string;
	output: string;
	explanation: string;
  }

// local problem data
export type Problem = {
	id: string;
	Title: string;
	order: number;
	Discription: string;
	Difficulty: string;
	Example: Example[];
	TestCases:string[];
	starterCode: string;
	
};

export type DBProblem = {
	Id: string;
	Title: string;
	Description: string;
	Difficulty: string;
	TestCases:string[];
	ExpectedOutputs: string[]; // Add this
 	 Explanations: string[]; // Add this
 	 Constraints: string[];
	  Example?: string[];
	starterCode: string;
};

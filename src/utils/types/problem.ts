interface Example {
	input: string;
	output: string;
	explanation: string;
  }
  type TestCase = {
	input: string;
	outputs: string;
  };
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
	TestCases: TestCase[];
	outputs: string[]; // Add this
 	 Explanations: string[]; // Add this
 	 Constraints: string[];
	  Example?: string[];
	starterCode: string;
};

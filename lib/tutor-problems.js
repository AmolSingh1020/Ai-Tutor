import { problems as catalogue } from "../src/data/problems.js";

// The public catalogue contains the exercise and topic. The server adds tutor-only assessment guidance.
export const tutorProblems = Object.fromEntries(catalogue.map(problem => [
  problem.id,
  {
    ...problem,
    subject: problem.courseName,
    rubric: "Assess the response against this learning objective: " + problem.learningObjective +
      " Independently work out the correct answer before judging the learner. Accept equivalent wording and valid alternative methods. For open-ended humanities and language exercises, reward accurate reasoning supported by the question rather than exact phrasing."
  }
]));

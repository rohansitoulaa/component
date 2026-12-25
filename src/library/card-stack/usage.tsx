import { CardStack } from "./card-stack";

const questions = [
  { ask: "Which river runs through Kathmandu?", answer: "The Bagmati" },
  { ask: "How high is Phewa Lake?", answer: "742 metres" },
];

export function QuizCards() {
  return (
    <CardStack label="Quiz questions">
      {questions.map(({ ask, answer }) => (
        <div key={ask} className="p-6">
          <h3 className="text-xl font-semibold">{ask}</h3>
          <p>{answer}</p>
        </div>
      ))}
    </CardStack>
  );
}

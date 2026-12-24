import { useState } from "react";
import { LearningComplete } from "../components/LearningComplete";
import { LearningPageContent } from "../components/LearningPageContent";

export function LearningPage() {
  const [complete, setComplete] = useState(false);

  if (complete) return <LearningComplete onBack={() => setComplete(false)} />;
  return <LearningPageContent onComplete={() => setComplete(true)} />;
}

import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { PageContext } from "../components/layout/AppLayout";
import { LearningPageContent } from "../components/learning/LearningPageContent";
import { LearningComplete } from "../components/learning/LearningComplete";

export function LearningPage() {
  const [complete, setComplete] = useState(false);
  const { showDemoNotice } = useOutletContext<PageContext>();
  if (complete) return <LearningComplete onBack={() => setComplete(false)} />;
  return (
    <LearningPageContent onComplete={() => setComplete(true)} showDemoNotice={showDemoNotice} />
  );
}

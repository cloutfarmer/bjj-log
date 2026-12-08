import { notFound } from "next/navigation";
import ReviewView from "../../components/organisms/Review/ReviewView";

// Development only: see app/dev/layout.dev.tsx.
export default function Preview() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <ReviewView />;
}

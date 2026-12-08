import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { isAuthenticated } from "../../../lib/auth";
import ReviewView from "../../components/organisms/Review/ReviewView";

export const metadata: Metadata = { title: "Review · BJJ Log" };

export default async function ReviewPage() {
  if (!(await isAuthenticated())) redirect("/login");
  return <ReviewView />;
}

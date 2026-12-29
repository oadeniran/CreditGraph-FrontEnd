import { notFound } from "next/navigation";
import DocArticle from "../DocArticle";
import chapters from "../chapters.json";

export function generateStaticParams() {
  return Object.keys(chapters).filter((topic) => topic !== "overview").map((topic) => ({ topic }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { topic } = await params;
  if (!Object.hasOwn(chapters, topic)) return {};
  return { title: chapters[topic].title + " | CreditGraph Docs" };
}

export default async function TopicPage({ params }) {
  const { topic } = await params;
  if (!Object.hasOwn(chapters, topic) || topic === "overview") notFound();
  return <DocArticle topic={topic} />;
}

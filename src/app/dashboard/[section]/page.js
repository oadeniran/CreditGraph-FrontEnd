import { notFound } from "next/navigation";
import { dashboardSections } from "../sections";

const sections = dashboardSections.filter(({ key }) => key !== "markets");

export function generateStaticParams() {
  return sections.map(({ key }) => ({ section: key }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { section } = await params;
  const current = sections.find(({ key }) => key === section);
  return current ? { title: current.label + " | CreditGraph" } : {};
}

export default async function DashboardPage({ params }) {
  const { section } = await params;
  if (!sections.some(({ key }) => key === section)) notFound();
  return null;
}

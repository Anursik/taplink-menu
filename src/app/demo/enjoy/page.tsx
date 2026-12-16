import type { Metadata } from "next";
import { EnjoyMenu } from "./EnjoyMenu";

export const metadata: Metadata = {
  title: "Демо-меню для ENJOY cafe | qalam.studio.semey",
  description: "Пример онлайн-меню, подготовленный для ENJOY cafe.",
  robots: { index: false, follow: false },
};

export default function EnjoyDemoPage() {
  return <EnjoyMenu />;
}

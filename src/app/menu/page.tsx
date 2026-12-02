import type { Metadata } from "next";
import { PublicMenu } from "./PublicMenu";

export const metadata: Metadata = {
  title: "NOMAD RESTAURANT — меню | TAPLINK MENU",
  description: "Цифровое меню NOMAD RESTAURANT. Демонстрация TAPLINK MENU.",
};

export default function MenuPage() {
  return <PublicMenu />;
}

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Logo />
      <h1 className="mt-10 text-6xl font-semibold tracking-tight">404</h1>
      <p className="mt-3 text-zinc-500">Такой страницы нет. Возможно, ссылка устарела.</p>
      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        <Link href="/" className={buttonClass("primary", "lg")}>
          На главную
        </Link>
        <Link href="/menu/" className={buttonClass("secondary", "lg")}>
          Открыть демо-меню
        </Link>
      </div>
    </div>
  );
}

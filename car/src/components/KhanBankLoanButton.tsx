import Link from "next/link";
import { khanBankLoanHref } from "@/lib/loan";

export function KhanBankLoanButton({
  car,
  downPercent,
  termMonths,
  monthly,
  price,
  variant = "blue",
  className = "",
}: {
  car?: string;
  downPercent?: number;
  termMonths?: number;
  monthly?: number;
  price?: number;
  variant?: "blue" | "light" | "dark";
  className?: string;
}) {
  const styles =
    variant === "light"
      ? "bg-white text-[#003da5] hover:bg-white/90"
      : variant === "dark"
        ? "btn-primary"
        : "bg-[#003da5] text-white hover:bg-[#00308a]";

  return (
    <Link
      href={khanBankLoanHref({ car, downPercent, termMonths, monthly, price })}
      className={`btn ${styles} ${className}`}
    >
      Хаан банкны зээл судлуулах
      <span aria-hidden>→</span>
    </Link>
  );
}

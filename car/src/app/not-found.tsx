import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <p className="font-display text-[96px] font-extrabold leading-none tabular-nums text-accent">404</p>
      <h1 className="mt-4 font-display text-[28px] font-bold text-text">Хуудас олдсонгүй</h1>
      <p className="mt-2 text-muted">
        Таны хайсан хуудас байхгүй байна.
      </p>
      <Link
        href="/"
        className="btn btn-primary mt-6"
      >
        Нүүр хуудас руу буцах
      </Link>
    </main>
  );
}

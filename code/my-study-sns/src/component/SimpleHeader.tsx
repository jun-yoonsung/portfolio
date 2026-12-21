import Link from "next/link";

export default function SimpleHeader() {
  return (
    <header className="absolute top-0 left-0 w-full p-4 bg-transparent">
      <div className="flex justify-center items-center">
        <Link href="/" className="text-xl font-bold text-gray-800 dark:text-gray-100">
          My Study SNS
        </Link>
      </div>
    </header>
  );
}
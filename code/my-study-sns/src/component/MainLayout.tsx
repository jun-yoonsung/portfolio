import Header from "./Header";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark:bg-gray-900 min-h-screen flex flex-col">
      <Header />
      {/* TopicFilter 제거 */}
      {/* ▼▼▼ items-center 대신 items-start 사용 ▼▼▼ */}
      <main className="w-full flex-1 flex items-start justify-center p-2 sm:p-5">
        {children}
      </main>
    </div>
  );
}
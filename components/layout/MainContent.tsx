interface MainContentProps {
  children: React.ReactNode;
}

export function MainContent({ children }: MainContentProps) {
  return (
    <main className="flex-1 min-w-0">
      <div className="w-full max-w-3xl py-12 sm:py-16">
        {children}
      </div>
    </main>
  );
}

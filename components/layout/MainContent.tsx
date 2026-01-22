interface MainContentProps {
  children: React.ReactNode;
}

export function MainContent({ children }: MainContentProps) {
  return (
    <main className="flex-1 ml-0 sm:ml-14">
      <div className="site-max-width mx-auto px-6 py-12 sm:px-12 sm:py-16">
        {children}
      </div>
    </main>
  );
}

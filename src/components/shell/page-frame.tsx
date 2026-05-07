import { cn } from "@/lib/utils";

export function PageFrame({ children, className, title, description }: { children?: React.ReactNode; className?: string; title: string; description: string }) {
  return (
    <section className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8", className)}>
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>
      </header>
      {children}
    </section>
  );
}

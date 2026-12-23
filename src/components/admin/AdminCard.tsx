import { Fresh } from "./Fresh";

export function AdminCard({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <>
      <h1 className="text-3xl">{title}</h1>
      {intro ? <p className="mt-2 max-w-2xl text-lg text-gris-fonce">{intro}</p> : null}
      <div className="mt-6 rounded-xl bg-white px-4 pt-6 ring-1 ring-gris-fonce/15 sm:px-8 sm:pt-8">
        <Fresh>{children}</Fresh>
        <div className="h-2" />
      </div>
    </>
  );
}

import { Photo } from "../ui/photo";
export function AuthShell({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[70vh] lg:grid-cols-2">
      <div className="hidden lg:block"><Photo k="maldives" priority sizes="50vw" className="h-full w-full" /></div>
      <div className="grid place-items-center bg-canvas px-4 py-12"><div className="card w-full max-w-md p-8">
        <h1 className="text-2xl font-extrabold">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}<div className="mt-6">{children}</div>
      </div></div>
    </div>
  );
}

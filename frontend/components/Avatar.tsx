interface AvatarProps {
  name: string;
  photo?: string | null;
  className?: string;
  /** optional tailwind size classes, defaults handled by className */
}

const PALETTES = [
  "bg-slate-700 text-sky-300",
  "bg-blue-900/60 text-sky-300",
  "bg-indigo-900/60 text-indigo-300",
  "bg-teal-900/60 text-teal-300",
];

function initialsOf(name: string): string {
  const parts = name.replace(/[^a-zA-Z ]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ID";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function paletteFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

export function Avatar({ name, photo, className = "" }: AvatarProps) {
  const base = `rounded-full object-cover border-2 border-sky-500 shrink-0 ${className}`;
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={name} className={base} />;
  }
  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold border-2 border-sky-500 shrink-0 ${paletteFor(name)} ${className}`}
      aria-label={name}
    >
      {initialsOf(name)}
    </div>
  );
}

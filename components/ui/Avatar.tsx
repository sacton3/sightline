interface AvatarProps {
  initials: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  name?: string;
}

const sizeClasses = {
  sm: "w-7 h-7 text-xs",
  md: "w-9 h-9 text-sm",
  lg: "w-11 h-11 text-base",
};

export function Avatar({ initials, color = "#3b38c9", size = "md", name }: AvatarProps) {
  return (
    <div
      title={name}
      className={[
        "rounded-full flex items-center justify-center font-bold text-white shrink-0",
        sizeClasses[size],
      ].join(" ")}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
}

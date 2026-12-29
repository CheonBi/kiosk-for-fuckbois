const colors = ["#DCEBFF", "#DBF2E5", "#FCE4CB", "#F1E2FD", "#FDE0E5", "#DDECF0"];
export function Avatar({ name, index = 0 }: { name?: string; index?: number }) {
  return (
    <span className="avatar" style={{ background: colors[index % colors.length] }}>
      {name?.slice(0, 1) || "?"}
    </span>
  );
}

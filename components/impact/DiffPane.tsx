export function DiffPane({ diff }: { diff: string }) {
  return (
    <pre
      style={{
        margin: 0,
        padding: 16,
        background: "#1D1D1D",
        color: "#F7F6F6",
        fontFamily: "var(--font-mono)",
        fontSize: 12,
        lineHeight: 1.5,
        overflow: "auto",
        maxHeight: 480,
        borderRadius: "var(--radius-lg)",
      }}
    >
      {diff.split("\n").map((line, i) => {
        let color = "#F7F6F6";
        if (line.startsWith("+") && !line.startsWith("+++")) color = "#86efac";
        if (line.startsWith("-") && !line.startsWith("---")) color = "#fca5a5";
        return (
          <div key={i} style={{ color }}>
            {line || " "}
          </div>
        );
      })}
    </pre>
  );
}

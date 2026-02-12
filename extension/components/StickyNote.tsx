type Props = {
  top: number;
  left: number;
  content: string;
  onChange: (val: string) => void;
};

export default function StickyNote({ top, left, content, onChange }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        background: "yellow",
        padding: "10px",
        width: "200px",
      }}
    >
      <textarea
        value={content}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%" }}
      />
    </div>
  );
}

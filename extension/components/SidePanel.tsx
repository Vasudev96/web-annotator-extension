type Annotation = {
  id: string;
  content: string;
};

type Props = {
  annotations: Annotation[];
  onSelect: (id: string) => void;
};

export default function SidePanel({ annotations, onSelect }: Props) {
  return (
    <div style={panelStyle}>
      <h3>Annotation</h3>
      {annotations.map((a) => (
        <div key={a.id} onClick={() => onSelect(a.id)}>
          {a.content || "Empty Note"}
        </div>
      ))}
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  position: "fixed",
  right: 0,
  top: 0,
  width: "300px",
  height: "100vh",
  background: "#222",
  color: "white",
  padding: "10px",
  zIndex: 999999,
};

type Props = {
  onAddComment: () => void;
};
export default function Toolbar({ onAddComment }: Props) {
  return (
    <div style={toolbarStyle}>
      <button onClick={onAddComment}>Add Comment</button>
    </div>
  );
}

const toolbarStyle: React.CSSProperties = {
  position: "fixed",
  borderRadius: "8px",
};

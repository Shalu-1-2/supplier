const Skeleton = ({ count = 3 }) => (
  <div className="sk-list" role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <div className="sk-card" key={i}>
        <div className="sk sk-img" />
        <div className="sk-lines">
          <div className="sk sk-line" style={{ width: "70%" }} />
          <div className="sk sk-line" style={{ width: "90%" }} />
          <div className="sk sk-line" style={{ width: "45%" }} />
        </div>
      </div>
    ))}
  </div>
);

export default Skeleton;

import LeaderCard from './LeaderCard';

const DepartmentGroup = ({ department, leaders }) => {
  const hasPastor = leaders.some((leader) => leader.featured);

  return (
    <div className="department-group">
      <h3>{department}</h3>
      <div className={`leaders-grid reveal-group${hasPastor ? ' with-pastor' : ''}`}>
        {leaders.map((leader) => (
          <LeaderCard key={leader.documentId} leader={leader} />
        ))}
      </div>
    </div>
  );
};

export default DepartmentGroup;

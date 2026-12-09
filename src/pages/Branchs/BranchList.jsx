import PaginatedTable from "../../components/crud/PaginatedList";

const BranchList = () => {
  const module = "branches";

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "rate", label: "Rate" },
    { key: "phone", label: "Phone" },
    { key: "action", label: "Action" },
  ];

  return (
    <PaginatedTable
      module={module}
      title="Branches"
      columns={columns}
    />
  );
};

export default BranchList;
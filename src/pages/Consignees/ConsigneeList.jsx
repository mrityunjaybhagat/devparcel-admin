import PaginatedTable from "../../components/crud/PaginatedList";

const ConsigneeList = () => {
  const module = "consignees";

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" ,

       render: (item) => (
    <a
      href={`/${module}/${item.id}`}
      className="consignee"
    >
      {item.name}
    </a>
  ),
    },
    { key: "gstin", label: "GSTIN" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    // { key: "address", label: "Address" },
    { key: "action", label: "Action" },
  ];

  return (
    <PaginatedTable
      module={module}
      title="Consignees"
      columns={columns}
    />
  );
};

export default ConsigneeList;
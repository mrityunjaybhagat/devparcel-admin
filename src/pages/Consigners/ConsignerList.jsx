import PaginatedTable from "../../components/crud/PaginatedList";

const ConsignerList = () => {
  const module = "consigners";

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" ,

       render: (item) => (
    <a
      href={`/${module}/${item.id}`}
      className="consigner"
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
      title="Consigner"
      columns={columns}
    />
  );
};

export default ConsignerList;
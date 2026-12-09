import PaginatedTable from "../../components/crud/PaginatedList";

const ShippingList = () => {
  const module = "shipments";

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" ,

       render: (item) => (
    <a
      href={`/${module}/${item.id}`}
      className="customers"
    >
      {item.name}
    </a>
  ),
    },
    { key: "origin_city", label: "origin_city" },
    { key: "destination_city", label: "destination_city" },
    { key: "parcel_type", label: "parcel_type" },
    { key: "weight", label: "weight" },
    { key: "status", label: "status" },
    { key: "action", label: "Action" },
  ];

  return (
    <PaginatedTable
      module={module}
      title="shipments"
      columns={columns}
    />
  );
};

export default ShippingList;
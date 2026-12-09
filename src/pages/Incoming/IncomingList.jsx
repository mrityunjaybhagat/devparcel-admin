import PaginatedTable from "../../components/crud/PaginatedList";

export default function IncomingList() {
    const formatDate = (date) => {
    if (!date) return "";

    const d = new Date(date);

    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    }).replaceAll("/", "-");
  };
  const columns = [
    {
      key: "date",
      label: "Date",
      render: (item) => formatDate(item.date),

    },
    {
      key: "consignment_no",
      label: "C.N.",
    },
    {
      key: "qnt",
      label: "Quantity",
    },
    {
      key: "consignor_id",
      label: "CONSIGNER",
      render: (item) => item.consignor?.name || "—",
    },
    {
      key: "consignee_id",
      label: "CONSIGNEE",
      render: (item) => item.consignee?.name || "—",
    },
    {
      key: "actual_weight",
      label: "Weight",
    },
    {
      key: "pkts",
      label: "Packets",
    },
    {
      key: "amount",
      label: "Amount",
      render: (item) => `₹${Number(item.amount || 0).toFixed(2)}`,
    },
    {
      key: "payment_type",
      label: "Payment Mode",
    },
    {
        key:"commission",
        label:"Comission",
    },
    {
      key: "branch",
      label: "Branch",
      render: (item) => item.branch?.name || "—",
    },
    {
      key: "action",
      label: "Action",
    },
  ];

  return (
    <PaginatedTable
      module="incomings"
      title="Incoming"
      columns={columns}
    />
  );
}
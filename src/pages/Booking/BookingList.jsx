import PaginatedTable from "../../components/crud/PaginatedList";

export default function BookingList() {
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
      label: "Consignment No",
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
      key: "chargeable_weight",
      label: "Weight",
    },
    {
      key: "payment_type",
      label: "Payment Mode",
    },
    {
      key: "grand_total",
      label: "Amount",
      render: (item) => `₹${Number(item.grand_total || 0).toFixed(2)}`,
    },
    {
      key: "action",
      label: "Action",
    },
  ];

  return (
    <PaginatedTable
      module="bookings"
      title="Bookings"
      columns={columns}
    />
  );
}
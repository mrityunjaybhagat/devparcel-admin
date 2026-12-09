import PaginatedTable from "../../components/crud/PaginatedList";

export default function InvoicesList() {
  const module = "invoices";

  const columns = [
    { key: "id", label: "ID" },
   {
  key: "invoice_number",
  label: "Invoice Number",
  render: (item) => (
    <a
      href={`/admin/invoice/${item.id}`}
      className="customers"
    >
      {item.invoice_number}
    </a>
  ),
},
 {
      key: "date",
      label: "Date",
    },
    {
      key: "customer",
      label: "Customer",
      render: (item) => item.customer?.name || "—",
    },
    {
      key: "total_amount",
      label: "Subtotal",
      render: (item) => `₹${item.total_amount}`,
    },
    {
      key: "gst_amount",
      label: "GST",
      render: (item) => `₹${item.gst_amount}`,
    },
    {
      key: "grand_total",
      label: "Total",
      render: (item) => `₹${item.grand_total}`,
    },
    {
      key: "status",
      label: "Status",
    },
    {
      key: "action",
      label: "Action",
    },
  ];

  return (
    <PaginatedTable
      module={module}
      title="Invoices"
      columns={columns}
    />
  );
};
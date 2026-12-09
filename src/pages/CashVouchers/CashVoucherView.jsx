import React, { useEffect, useState } from "react";
import { ChevronLeft, Pencil, Download, Mail, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getData } from "../../api/apiAxios.js";
import FormDrawer from "../../components/common/FormDrawer.jsx";
import CashVoucherForm from "./CashVoucherForm.jsx";

export default function CashVoucherView({ id }) {
  const navigate = useNavigate();

  const [voucher, setVoucher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);

    getData(`cash-vouchers/${id}`)
      .then((data) => {
        if (!cancelled) setVoucher(data);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Couldn't load this cash voucher.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="loading-state">
        Loading cash voucher…
      </div>
    );
  }

  if (error || !voucher) {
    return (
      <div>
        <button
          className="link-btn"
          onClick={() => navigate("/admin/cash-vouchers")}
        >
          <ChevronLeft size={15} />
          Back to Cash Vouchers
        </button>

        <div className="error-banner">
          {error || "Cash voucher not found."}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 780 }}>

      <button
        className="link-btn"
        onClick={() => navigate("/admin/cash-vouchers")}
      >
        <ChevronLeft size={15} />
        Back to Cash Vouchers
      </button>

      <div className="page-head-row">

        <div>
          <h1 className="page-title">
            Cash Voucher
          </h1>

          <p className="page-sub">
            {voucher.date}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >

          <button
            className="btn btn-secondary btn-sm"
            title="Download PDF"
          >
            <Download size={13} />
            Download
          </button>

          <button
            className="btn btn-secondary btn-sm"
            title="Share via WhatsApp"
          >
            <MessageCircle size={13} />
            WhatsApp
          </button>

          <button
            className="btn btn-secondary btn-sm"
            title="Send via Email"
          >
            <Mail size={13} />
            Email
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setEditOpen(true)}
          >
            <Pencil size={13} />
            Edit
          </button>

        </div>
      </div>

      <div className="box" style={{ marginBottom: 20 }}>

        <div className="box-header">
          Voucher Details
        </div>

        <div className="box-body">

          <div style={{ marginBottom: 14 }}>
            <div className="list-meta">
              Voucher Type
            </div>

            <div className="list-title">
              {voucher.type}
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div className="list-meta">
              {voucher.type === "Receipt"
                ? "Received From"
                : "Paid To"}
            </div>

            <div className="list-title">
              {voucher.party_name || "—"}
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div className="list-meta">
              Payment Mode
            </div>

            <div className="list-title">
              {voucher.payment_mode}
            </div>
          </div>

          <div>
            <div className="list-meta">
              Narration
            </div>

            <div className="list-title">
              {voucher.narration || "—"}
            </div>
          </div>

        </div>
      </div>

      <div className="invoice-totals">

        <div className="invoice-totals-grand">
          <span>Amount</span>

          <span>
            ₹{Number(voucher.amount || 0).toFixed(2)}
          </span>
        </div>

      </div>

      <FormDrawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Cash Voucher"
        width={560}
      >
        <CashVoucherForm
          formData={voucher}
          setFormData={setVoucher}
          onSubmit={async () => {
            // connect your existing update handler here
          }}
          onClose={() => setEditOpen(false)}
        />
      </FormDrawer>

    </div>
  );
}
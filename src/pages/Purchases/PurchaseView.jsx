import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Pencil } from "lucide-react";

import FormDrawer from "../../components/common/FormDrawer.jsx";
import PurchaseForm from "./PurchaseForm.jsx";
import { getData } from "../../api/apiAxios.js";

function statusClass(status) {
  const s = (status || "").toLowerCase();

  if (s === "paid") return "paid";
  if (s === "unpaid") return "unpaid";

  return "draft";
}

export default function PurchaseView({ id:propId}) {
  const { id: routeId } = useParams();
  const id = propId || routeId;
  const navigate = useNavigate();
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);

    getData(`purchases/${id}`)
      .then((data) => {
        if (!cancelled) {
          setPurchase(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Couldn't load this purchase.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="loading-state">
        Loading purchase…
      </div>
    );
  }

  if (error || !purchase) {
    return (
      <div>
        <button
          className="link-btn"
          onClick={() => navigate("/admin/purchases")}
        >
          <ChevronLeft size={15} />
          Back to Purchases
        </button>

        <div className="error-banner">
          {error || "Purchase not found."}
        </div>
      </div>
    );
  }

  const items = purchase.items || [];

  return (
    <div style={{ maxWidth: 780 }}>

      <button
        className="link-btn"
        onClick={() => navigate("/admin/purchases")}
      >
        <ChevronLeft size={15} />
        Back to Purchases
      </button>

      {/* HEADER */}

      <div className="page-head-row">

        <div>
          <h1 className="page-title">
            {purchase.purchase_number}
          </h1>

          <p className="page-sub">
            {purchase.date}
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
          {purchase.status && (
            <span
              className={`status-pill ${statusClass(
                purchase.status
              )}`}
            >
              <span className="status-dot" />
              {purchase.status}
            </span>
          )}

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setEditOpen(true)}
          >
            <Pencil size={13} />
            Edit
          </button>

        </div>
      </div>

      {/* SUPPLIER */}

      <div
        className="box"
        style={{ marginBottom: 20 }}
      >
        <div className="box-header">
          Supplier
        </div>

        <div className="box-body">

          <div
            className="list-title"
            style={{ marginBottom: 4 }}
          >
            {purchase.supplier?.name || "—"}
          </div>

          <div className="list-meta">
            {purchase.supplier?.email || ""}
            {purchase.supplier?.email &&
              purchase.supplier?.phone &&
              " · "}
            {purchase.supplier?.phone || ""}
          </div>

          {purchase.supplier?.address && (
            <div
              className="list-meta"
              style={{ marginTop: 4 }}
            >
              {purchase.supplier.address}
            </div>
          )}

          {purchase.supplier?.gstin &&
            purchase.supplier.gstin !== "0" && (
              <div
                className="list-meta"
                style={{ marginTop: 4 }}
              >
                GSTIN: {purchase.supplier.gstin}
              </div>
            )}

        </div>
      </div>

      {/* ITEMS */}

      <div
        className="table-card"
        style={{ marginBottom: 20 }}
      >
        <table className="data-table">

          <thead>
            <tr>
              <th>Product</th>
              <th>HSN</th>
              <th>Qty</th>
              <th>MRP</th>
              <th>Rate</th>
              <th>Discount</th>
              <th>GST %</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>

            {items.length > 0 ? (
              items.map((item) => (
                <tr key={item.id}>

                  <td>
                    {item.product?.name ||
                      item.product_id}
                  </td>

                  <td>
                    {item.product?.hsn_code || ""}
                  </td>

                  <td>
                    {item.quantity}
                  </td>

                  <td>
                    ₹{item.mrp}
                  </td>

                  <td>
                    ₹{item.rate}
                  </td>

                  <td>
                    {item.discount || 0}%
                  </td>

                  <td>
                    {item.gst_rate}%
                  </td>

                  <td>
                    ₹{item.total}
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8">
                  No purchase items available.
                </td>
              </tr>
            )}

          </tbody>

        </table>
      </div>

      {/* TOTALS */}

      <div className="invoice-totals">

        <div>
          <span>Subtotal</span>
          <span>
            ₹{purchase.total_amount}
          </span>
        </div>

        <div>
          <span>GST</span>
          <span>
            ₹{purchase.gst_amount}
          </span>
        </div>

        <div className="invoice-totals-grand">
          <span>Grand Total</span>
          <span>
            ₹{purchase.grand_total}
          </span>
        </div>

      </div>

      {/* EDIT */}

      <FormDrawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Purchase"
        width={560}
      >
        <PurchaseForm
          initial={purchase}
          onCancel={() => setEditOpen(false)}
          onSuccess={(updated) => {
            setEditOpen(false);
            setPurchase(updated);
          }}
        />
      </FormDrawer>

    </div>
  );
}
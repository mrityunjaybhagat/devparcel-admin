
import React, { useEffect, useMemo, useState } from "react";
import "./ConsignmentForm.css";

import FieldLabel from "../../components/forms/FieldLabel.jsx";
import SearchableSelect from "../../components/SearchableSelect.jsx";
import { getData } from "../../api/apiAxios";
import { printBiltyPDF } from "./printBiltyPDF.jsx";

const toNumber = (value) => Number(value) || 0;

const REQUIRED_FIELDS = [
  "consignor_id",
  "consignee_id",
  "date",
  "from_city",
  "to_city",
  "articles",
  "actual_weight",
  "rate",
];

export default function BookingForm({
  formData,
  setFormData,
  onSubmit,
  onClose,
}) {
  const [consignors, setConsignors] = useState([]);
  const [consignees, setConsignees] = useState([]);
  const [loadingRefs, setLoadingRefs] = useState(true);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const form = formData || {};

  useEffect(() => {
    Promise.all([
      getData("consigners?offset=0&limit=100"),
      getData("consignees?offset=0&limit=100"),
    ])
      .then(([consignorRes, consigneeRes]) => {
        setConsignors(consignorRes.data || []);
        setConsignees(consigneeRes.data || []);
        setLoadingRefs(false);
      })
      .catch((error) => {
        console.error("Failed to load parties:", error);
        setFormError("Couldn't load consignors/consignees.");
        setLoadingRefs(false);
      });
  }, []);
useEffect(() => {
  if (!formData?.id && !formData?.date) {
    const today = new Date().toISOString().split("T")[0];

    setFormData((prev) => ({
      ...prev,
      date: today,
    }));
  }
}, [formData?.id, formData?.date, setFormData]);
  const setField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [field]: null,
    }));

    setFormError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setField(name, value);
  };

  const freight = useMemo(
    () => toNumber(form.rate) * toNumber(form.actual_weight),
    [form.rate, form.actual_weight]
  );

  const grandTotal = useMemo(
    () =>
      freight +
      toNumber(form.bilti_charge ?? 100) +
      toNumber(form.insurance) +
      toNumber(form.pickup_charge) +
      toNumber(form.gst),
    [
      freight,
      form.bilti_charge,
      form.insurance,
      form.pickup_charge,
      form.gst,
    ]
  );

  const advance = toNumber(form.advance);
  const balanceDue = grandTotal - advance;

  const money = (amount) =>
    `₹ ${toNumber(amount).toFixed(2)}`;

  const validate = () => {
    const errors = {};

    REQUIRED_FIELDS.forEach((field) => {
      if (
        form[field] === undefined ||
        form[field] === null ||
        String(form[field]).trim() === ""
      ) {
        errors[field] = "This field is required.";
      }
    });

    if (form.articles && toNumber(form.articles) <= 0) {
      errors.articles = "Enter at least one article.";
    }

    if (toNumber(form.actual_weight) < 0) {
      errors.actual_weight = "Weight cannot be negative.";
    }

    if (toNumber(form.rate) < 0) {
      errors.rate = "Rate cannot be negative.";
    }

    if (advance < 0) {
      errors.advance = "Advance cannot be negative.";
    }

    if (advance > grandTotal) {
      errors.advance = "Advance cannot exceed Grand Total.";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setFormError("");
    setSaving(true);
    const payload = {
      ...form,

      articles: toNumber(form.articles),
      actual_weight: toNumber(form.actual_weight),
      rate: toNumber(form.rate),
      value: toNumber(form.value),
      chargeable_weight: toNumber(form.chargeable_weight),

      freight,
      bilti_charge: toNumber(form.bilti_charge ?? 100),
      insurance: toNumber(form.insurance),
      pickup_charge: toNumber(form.pickup_charge),
      gst: toNumber(form.gst),

      advance,
      grand_total: grandTotal,
      balance_due: balanceDue,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      const errors = error.response?.data?.errors;

      const message = errors
        ? Object.values(errors).flat().join(", ")
        : error.response?.data?.message ||
          error.message ||
          "Unable to save booking. Please try again.";

      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

const handlePrintBilty = async () => {
  if (!form?.id) {
    setFormError("Cannot print bilty for unsaved booking.");
    alert("Cannot print bilty for unsaved booking.");
    return;
  }
  try {
    await printBiltyPDF(form.id);
  } catch (error) {
    console.error("Failed to print bilty:", error);
    setFormError("Failed to print bilty.");
  }
};
  if (loadingRefs) {
    return (
      <div className="loading-state">
        Loading consignors and consignees…
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="form-stack">

      {formError && (
        <div className="error-banner">
          {formError}
        </div>
      )}

      {/* CONSIGNOR AND CONSIGNEE */}

      <div className="form-grid-2">

        <div>
          <FieldLabel>Consignor</FieldLabel>

          <SearchableSelect
            options={consignors.map((c) => ({
              value: c.id,
              label: c.name,
            }))}
            value={form.consignor_id || ""}
            onChange={(val) => {
              const selected = consignors.find(
                (c) => String(c.id) === String(val)
              );

              setFormData((prev) => ({
                ...prev,
                consignor_id: val,
                consignor_name: selected?.name || "",
                consignor_address: selected?.address || "",
                consignor_gstin: selected?.gstin || "",
                consignor_phone: selected?.phone || "",
              }));

              setFieldErrors((prev) => ({
                ...prev,
                consignor_name: null,
              }));
            }}
            placeholder="Search consignors…"
          />

          {fieldErrors.consignor_name && (
            <div className="field-error">
              {fieldErrors.consignor_name}
            </div>
          )}
        </div>

        <div>
          <FieldLabel>Consignee</FieldLabel>

          <SearchableSelect
            options={consignees.map((c) => ({
              value: c.id,
              label: c.name,
            }))}
            value={form.consignee_id || ""}
            onChange={(val) => {
              const selected = consignees.find(
                (c) => String(c.id) === String(val)
              );

              setFormData((prev) => ({
                ...prev,
                consignee_id: val,
                consignee_name: selected?.name || "",
                consignee_address: selected?.address || "",
                consignee_gstin: selected?.gstin || "",
                consignee_phone: selected?.phone || "",
              }));

              setFieldErrors((prev) => ({
                ...prev,
                consignee_name: null,
              }));
            }}
            placeholder="Search consignees…"
          />

          {fieldErrors.consignee_name && (
            <div className="field-error">
              {fieldErrors.consignee_name}
            </div>
          )}
        </div>

      </div>

      {/* BOOKING INFORMATION */}

      <div
        className="form-grid-2"
        style={{
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        }}
      >

        <div>
          <FieldLabel>Date</FieldLabel>
          <input
            type="date"
            className="select"
            name="date"
            value={form.date ? String(form.date).slice(0, 10) : ""}
            onChange={handleChange}
          />
          {fieldErrors.date && (
            <div className="field-error">{fieldErrors.date}</div>
          )}
        </div>

        <div>
          <FieldLabel>LR/CN No.</FieldLabel>
          <input
            className="text-input"
            name="consignment_no"
            value={form.consignment_no || ""}
            onChange={handleChange}
          />
        </div>

        <div>
          <FieldLabel>Payment Type</FieldLabel>
          <select
            className="select"
            name="payment_type"
            value={form.payment_type || "TO PAY"}
            onChange={handleChange}
          >
            <option value="TO PAY">TO PAY</option>
            <option value="PAID">PAID</option>
          </select>
        </div>

        <div>
          <FieldLabel>From</FieldLabel>
          <input
            className="text-input"
            name="from_city"
            value={form.from_city || ""}
            onChange={handleChange}
          />
          {fieldErrors.from_city && (
            <div className="field-error">{fieldErrors.from_city}</div>
          )}
        </div>

        <div>
          <FieldLabel>To</FieldLabel>
          <input
            className="text-input"
            name="to_city"
            value={form.to_city || ""}
            onChange={handleChange}
          />
          {fieldErrors.to_city && (
            <div className="field-error">{fieldErrors.to_city}</div>
          )}
        </div>

        <div>
          <FieldLabel>Entered By</FieldLabel>
          <input
            className="text-input"
            name="entered_by"
            value={form.entered_by || ""}
            onChange={handleChange}
          />
        </div>

      </div>

      {/* ARTICLE DETAILS */}

      <div
        className="form-grid-2"
        style={{
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        }}
      >

        <div>
          <FieldLabel>Articles / Packages</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="articles"
            min="1"
            value={form.articles ?? ""}
            onChange={handleChange}
          />
          {fieldErrors.articles && (
            <div className="field-error">{fieldErrors.articles}</div>
          )}
        </div>

        <div>
          <FieldLabel>Actual Weight (KG)</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="actual_weight"
            min="0"
            step="0.01"
            value={form.actual_weight ?? ""}
            onChange={handleChange}
          />
          {fieldErrors.actual_weight && (
            <div className="field-error">
              {fieldErrors.actual_weight}
            </div>
          )}
        </div>

        <div>
          <FieldLabel>Rate (₹ / KG)</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="rate"
            min="0"
            step="0.01"
            value={form.rate ?? ""}
            onChange={handleChange}
          />
          {fieldErrors.rate && (
            <div className="field-error">{fieldErrors.rate}</div>
          )}
        </div>

        <div>
          <FieldLabel>Value (₹)</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="value"
            min="0"
            step="0.01"
            value={form.value ?? ""}
            onChange={handleChange}
          />
        </div>

        <div>
          <FieldLabel>Chargeable Weight (KG)</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="chargeable_weight"
            min="0"
            step="0.01"
            value={form.chargeable_weight ?? ""}
            onChange={handleChange}
          />
        </div>

        <div>
          <FieldLabel>Description</FieldLabel>
          <input
            className="text-input"
            name="description"
            value={form.description || ""}
            onChange={handleChange}
            placeholder="e.g. Saree"
          />
        </div>

      </div>

      {/* CHARGES */}

      <div
        className="form-grid-2"
        style={{
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        }}
      >

        <div>
          <FieldLabel>Freight</FieldLabel>
          <input
            className="text-input"
            value={money(freight)}
            readOnly
          />
        </div>

        <div>
          <FieldLabel>Bilti Charge</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="bilti_charge"
            min="0"
            step="10"
            value={form.bilti_charge ?? 100}
            onChange={handleChange}
          />
        </div>

        <div>
          <FieldLabel>Insurance Amount</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="insurance"
            min="0"
            step="10"
            value={form.insurance ?? 0}
            onChange={handleChange}
          />
        </div>

        <div>
          <FieldLabel>Pickup Charge</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="pickup_charge"
            min="0"
            step="10"
            value={form.pickup_charge ?? 0}
            onChange={handleChange}
          />
        </div>

        <div>
          <FieldLabel>GST Amount</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="gst"
            min="0"
            step="0.01"
            value={form.gst ?? 0}
            onChange={handleChange}
          />
        </div>

        <div>
          <FieldLabel>Advance Received</FieldLabel>
          <input
            type="number"
            className="text-input"
            name="advance"
            min="0"
            step="0.01"
            value={form.advance ?? 0}
            onChange={handleChange}
          />
          {fieldErrors.advance && (
            <div className="field-error">{fieldErrors.advance}</div>
          )}
        </div>

      </div>

      {/* GST DETAILS */}

      <div className="form-grid-2">

        <div>
          <FieldLabel>GST Payable By</FieldLabel>
          <select
            className="select"
            name="gst_payable_by"
            value={form.gst_payable_by || "Consignee"}
            onChange={handleChange}
          >
            <option value="Consignee">Consignee</option>
            <option value="Consignor">Consignor</option>
            <option value="Transporter">Transporter</option>
          </select>
        </div>

      </div>

      {/* TOTALS */}

      <div className="invoice-totals">

        <div>
          <span>Freight</span>
          <span>{money(freight)}</span>
        </div>

        <div>
          <span>Bilti Charge</span>
          <span>{money(form.bilti_charge ?? 100)}</span>
        </div>

        <div>
          <span>Insurance</span>
          <span>{money(form.insurance)}</span>
        </div>

        <div>
          <span>Pickup Charge</span>
          <span>{money(form.pickup_charge)}</span>
        </div>

        <div>
          <span>GST</span>
          <span>{money(form.gst)}</span>
        </div>

        <div className="invoice-totals-grand">
          <span>Grand Total</span>
          <span>{money(grandTotal)}</span>
        </div>

        <div>
          <span>Advance Received</span>
          <span>{money(advance)}</span>
        </div>

        <div className="invoice-totals-grand">
          <span>Balance Due</span>
          <span>{money(balanceDue)}</span>
        </div>

      </div>

      {/* ACTIONS */}

      <div className="action-row">

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
          disabled={saving}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving}
        >
          {saving
            ? "Saving…"
            : form.id
            ? "Save Changes"
            : "Create Booking"}
        </button>
<button
type="button"
className="btn btn-primary"
onClick={handlePrintBilty}
disabled={saving || !form.id}
>
Print Bilty
</button>
      </div>

    </form>
  );
}

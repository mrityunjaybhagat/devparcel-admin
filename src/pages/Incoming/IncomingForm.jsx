
import React, { useEffect, useMemo, useState } from "react";

import FieldLabel from "../../components/forms/FieldLabel.jsx";
import SearchableSelect from "../../components/SearchableSelect.jsx";
import { getData } from "../../api/apiAxios.js";

const toNumber = (value) => Number(value) || 0;

const REQUIRED_FIELDS = [
  "consignor_id",
  "consignee_id",
  "branch_id",
  "date",
  "actual_weight",
];

export default function IncomingForm({
  formData,
  setFormData,
  onSubmit,
  onClose,
}) {
  const [consignors, setConsignors] = useState([]);
  const [consignees, setConsignees] = useState([]);
  const [branches, setBranches] = useState([]);

  const [loadingRefs, setLoadingRefs] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const form = formData || {};

  // LOAD DROPDOWN DATA
  useEffect(() => {
    Promise.all([
      getData("consigners?offset=0&limit=100"),
      getData("consignees?offset=0&limit=100"),
      getData("branches?offset=0&limit=100"),
    ])
      .then(([consignorRes, consigneeRes, branchRes]) => {
        setConsignors(consignorRes.data || []);
        setConsignees(consigneeRes.data || []);
        setBranches(branchRes.data || []);
        setLoadingRefs(false);
      })
      .catch((error) => {
        console.error("Failed to load reference data:", error);
        setFormError("Couldn't load consignors, consignees or branches.");
        setLoadingRefs(false);
      });
  }, []);

  // DEFAULT DATE
  useEffect(() => {
    if (!formData?.id && !formData?.date) {
      const today = new Date().toISOString().split("T")[0];

      setFormData((prev) => ({
        ...prev,
        date: today,
      }));
    }
  }, [formData?.id, formData?.date, setFormData]);

  // FIELD HANDLER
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

  // COMMISSION = WEIGHT * BRANCH RATE
  const commission = useMemo(
    () => toNumber(form.actual_weight) * toNumber(form.rate),
    [form.actual_weight, form.rate]
  );

  const money = (amount) => `₹ ${toNumber(amount).toFixed(2)}`;

  // VALIDATION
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

    if (toNumber(form.actual_weight) < 0) {
      errors.actual_weight = "Weight cannot be negative.";
    }

    if (toNumber(form.qnt) < 0) {
      errors.qnt = "Quantity cannot be negative.";
    }

    if (toNumber(form.pkts) < 0) {
      errors.pkts = "Packets cannot be negative.";
    }

    if (toNumber(form.value) < 0) {
      errors.value = "Value cannot be negative.";
    }

    if (toNumber(form.amount) < 0) {
      errors.amount = "Amount cannot be negative.";
    }

    return errors;
  };

  // SUBMIT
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

    // REMOVE UNUSED LEGACY FIELDS
    const {
      articles,
      advance,
      chargeable_weight,
      freight,
      bilti_charge,
      insurance,
      pickup_charge,
      gst,
      gst_payable_by,
      grand_total,
      balance_due,
      entered_by,
      owner_risk,
      commission_rate,
      commission,
      ...cleanForm
    } = form;

    const payload = {
      ...cleanForm,
      qnt: toNumber(form.qnt),
      pkts: toNumber(form.pkts),
      actual_weight: toNumber(form.actual_weight),
      rate: toNumber(form.rate),
      value: toNumber(form.value),
      amount: toNumber(form.amount),
      commission: commission,
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      const errors = error.response?.data?.errors;

      const message = errors
        ? Object.values(errors).flat().join(", ")
        : error.response?.data?.message ||
          error.message ||
          "Unable to save incoming. Please try again.";

      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loadingRefs) {
    return (
      <div className="loading-state">
        Loading consignors, consignees and branches…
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

      {/* 1. BOOKING INFORMATION */}
      <div>
        {/* <h3>1. Booking Information</h3> */}

        <div className="form-grid-2">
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
              placeholder="Enter CN/LR number"
            />
          </div>
        </div>
      </div>

      {/* 2. PARTIES */}
      <div>
        {/* <h3>2. Parties</h3> */}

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
                  consignor_id: null,
                }));
              }}
              placeholder="Search consignors…"
            />
            {fieldErrors.consignor_id && (
              <div className="field-error">
                {fieldErrors.consignor_id}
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
                  consignee_id: null,
                }));
              }}
              placeholder="Search consignees…"
            />
            {fieldErrors.consignee_id && (
              <div className="field-error">
                {fieldErrors.consignee_id}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. SHIPMENT DETAILS */}
      <div>
        {/* <h3>3. Shipment Details</h3> */}

        <div
          className="form-grid-2"
          style={{
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          }}
        >
          <div>
            <FieldLabel>QNT</FieldLabel>
            <input
              type="number"
              className="text-input"
              name="qnt"
              min="0"
              step="1"
              value={form.qnt ?? ""}
              onChange={handleChange}
              placeholder="Quantity"
            />
            {fieldErrors.qnt && (
              <div className="field-error">{fieldErrors.qnt}</div>
            )}
          </div>

          <div>
            <FieldLabel>PKTS</FieldLabel>
            <input
              type="number"
              className="text-input"
              name="pkts"
              min="0"
              step="1"
              value={form.pkts ?? ""}
              onChange={handleChange}
              placeholder="Packets"
            />
            {fieldErrors.pkts && (
              <div className="field-error">{fieldErrors.pkts}</div>
            )}
          </div>

          <div>
            <FieldLabel>Weight (KG)</FieldLabel>
            <input
              type="number"
              className="text-input"
              name="actual_weight"
              min="0"
              step="0.01"
              value={form.actual_weight ?? ""}
              onChange={handleChange}
              placeholder="Weight"
            />
            {fieldErrors.actual_weight && (
              <div className="field-error">
                {fieldErrors.actual_weight}
              </div>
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
              placeholder="Declared value"
            />
            {fieldErrors.value && (
              <div className="field-error">{fieldErrors.value}</div>
            )}
          </div>
        </div>
      </div>

      {/* 4. PAYMENT DETAILS */}
      <div>
        {/* <h3>4. Payment Details</h3> */}

        <div className="form-grid-2">
          <div>
            <FieldLabel>Amount (₹)</FieldLabel>
            <input
              type="number"
              className="text-input"
              name="amount"
              min="0"
              step="0.01"
              value={form.amount ?? ""}
              onChange={handleChange}
              placeholder="Enter transport amount"
            />
            {fieldErrors.amount && (
              <div className="field-error">{fieldErrors.amount}</div>
            )}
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
        </div>
      </div>

      {/* 5. BRANCH & COMMISSION */}
      <div>
        {/* <h3>5. Branch & Commission</h3> */}

        <div
          className="form-grid-2"
          style={{
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          }}
        >
          <div>
            <FieldLabel>Branch</FieldLabel>
            <SearchableSelect
              options={branches.map((b) => ({
                value: b.id,
                label: b.name,
              }))}
              value={form.branch_id || ""}
              onChange={(val) => {
                const selected = branches.find(
                  (b) => String(b.id) === String(val)
                );

                setFormData((prev) => ({
                  ...prev,
                  branch_id: val,
                  rate: selected ? selected.rate : "",
                }));

                setFieldErrors((prev) => ({
                  ...prev,
                  branch_id: null,
                  rate: null,
                }));
              }}
              placeholder="Search branches…"
            />
            {fieldErrors.branch_id && (
              <div className="field-error">
                {fieldErrors.branch_id}
              </div>
            )}
          </div>

          <div>
            <FieldLabel>Branch Rate (₹)</FieldLabel>
            <input
              type="number"
              className="text-input"
              name="rate"
              value={form.rate ?? ""}
              readOnly
              placeholder="Select branch first"
            />
          </div>

          <div>
            <FieldLabel>Commission (₹)</FieldLabel>
            <input
              type="text"
              className="text-input"
              value={money(commission)}
              readOnly
            />
          </div>
        </div>
      </div>

      {/* 6. ADDITIONAL DETAILS */}
      <div>
        {/* <h3>6. Additional Details</h3> */}

        <div className="form-grid-2">
          <div>
            <FieldLabel>Delivery</FieldLabel>
            <input
              type="text"
              className="text-input"
              name="delivery"
              value={form.delivery || ""}
              onChange={handleChange}
              placeholder="Enter delivery details"
            />
          </div>

          <div>
            <FieldLabel>By</FieldLabel>
            <input
              type="text"
              className="text-input"
              name="transport_by"
              value={form.transport_by || ""}
              onChange={handleChange}
              placeholder="Enter name"
            />
          </div>
        </div>
      </div>

      {/* 7. COMMISSION SUMMARY */}
      <div>
        {/* <h3>7. Commission Summary</h3> */}

        <div className="invoice-totals">
          <div className="invoice-totals-grand">
            <span>Commission (Weight × Rate)</span>
            <span>{money(commission)}</span>
          </div>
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
            : "Create Incoming"}
        </button>
      </div>

    </form>
  );
}


import React, { useMemo, useState,useEffect } from "react";
import "./ConsignmentForm.css";

import { getData } from "../../api/apiAxios";
import { generateBiltyPDF } from "./generateBiltyPDF";

const toNumber = (value) => Number(value) || 0;

const REQUIRED_FIELDS = [
  "consignor_name",
  "consignee_name",
  "date",
  "from_city",
  "to_city",
  "articles",
  "actual_weight",
  "rate",
];

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  error,
  ...props
}) {
  return (
    <label className="bilty-field">
      <span>
        {label} {required && <b className="required">*</b>}
      </span>

      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
        {...props}
      />

      {error && <div className="field-error">{error}</div>}
    </label>
  );
}

function Section({ title, children, className = "" }) {
  return (
    <section className={`bilty-section ${className}`}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export default function ConsignmentForm({
  formData,
  setFormData,
  onSubmit,
  onClose,
}) {
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const form = formData || {};

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: null,
    }));

    setFormError("");
  };

  const freight = useMemo(
    () =>
      toNumber(form.rate) * toNumber(form.actual_weight),
    [form.rate, form.actual_weight]
  );

  const grandTotal = useMemo(
    () =>
      freight +
      toNumber(form.bilti_charge) +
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

    if (
      form.actual_weight !== "" &&
      toNumber(form.actual_weight) < 0
    ) {
      errors.actual_weight = "Weight cannot be negative.";
    }

    if (form.rate !== "" && toNumber(form.rate) < 0) {
      errors.rate = "Rate cannot be negative.";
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
      bilti_charge: toNumber(form.bilti_charge),
      insurance: toNumber(form.insurance),
      pickup_charge: toNumber(form.pickup_charge),
      gst: toNumber(form.gst),

      grand_total: grandTotal,
      owner_risk: Boolean(form.owner_risk),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      const errors = error.response?.data?.errors;

      const message = errors
        ? Object.values(errors).flat().join(", ")
        : error.response?.data?.message ||
          error.message ||
          "Unable to save consignment. Please try again.";

      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (window.confirm("Clear all consignment details?")) {
      setFormData((prev) => ({
        ...prev,
        consignment_no: "",
        invoice_no: "",
        payment_type: "TO PAY",
        consignor_name: "",
        consignor_address: "",
        consignor_gstin: "",
        consignor_phone: "",
        consignee_name: "",
        consignee_address: "",
        consignee_gstin: "",
        consignee_phone: "",
        from_city: "",
        to_city: "",
        articles: "1",
        description: "",
        actual_weight: "",
        rate: "",
        value: "",
        chargeable_weight: "",
        bilti_charge: "0",
        insurance: "",
        pickup_charge: "",
        gst: "",
        gst_payable_by: "Consignee",
        entered_by: "",
        owner_risk: true,
      }));

      setFieldErrors({});
      setFormError("");
    }
  };

  return (
    <div className="bilty-page">
      <form className="bilty-paper" onSubmit={handleSubmit}>

        {formError && (
          <div className="error-banner" role="alert">
            {formError}
          </div>
        )}

        {/* HEADER */}
        <header className="bilty-header">
          <div className="bilty-company">
            <span className="bilty-gstin">
              GSTIN: 19BPRPS9815L1ZP
            </span>

            <h1>DEV PARCEL SERVICE</h1>

            <p>
              H.O.: 9 Sovaram Basak Street, Burra Bazar,
              Kolkata - 700007
            </p>

            <p>Phone: 8299367249, 9279353697</p>
          </div>

          <div className="bilty-number">
            <span>CONSIGNMENT NO.</span>
            <strong>{form.consignment_no || "NEW"}</strong>
          </div>
        </header>

        {/* CONSIGNOR AND CONSIGNEE */}
        <div className="bilty-top-grid">
          <Section title="CONSIGNOR">
            <FormField
              label="Name"
              name="consignor_name"
              value={form.consignor_name}
              onChange={handleChange}
              required
              error={fieldErrors.consignor_name}
            />

            <FormField
              label="Address"
              name="consignor_address"
              value={form.consignor_address}
              onChange={handleChange}
            />

            <FormField
              label="GSTIN"
              name="consignor_gstin"
              value={form.consignor_gstin}
              onChange={handleChange}
            />

            <FormField
              label="Mobile"
              name="consignor_phone"
              value={form.consignor_phone}
              onChange={handleChange}
            />
          </Section>

          <Section title="CONSIGNEE">
            <FormField
              label="Name"
              name="consignee_name"
              value={form.consignee_name}
              onChange={handleChange}
              required
              error={fieldErrors.consignee_name}
            />

            <FormField
              label="Address"
              name="consignee_address"
              value={form.consignee_address}
              onChange={handleChange}
            />

            <FormField
              label="GSTIN"
              name="consignee_gstin"
              value={form.consignee_gstin}
              onChange={handleChange}
            />

            <FormField
              label="Mobile"
              name="consignee_phone"
              value={form.consignee_phone}
              onChange={handleChange}
            />
          </Section>
        </div>

        {/* CONSIGNMENT INFORMATION */}
        <Section title="CONSIGNMENT INFORMATION">
          <div className="bilty-meta">
            <FormField
              label="Date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
              error={fieldErrors.date}
            />

            <FormField
              label="Invoice No."
              name="invoice_no"
              value={form.invoice_no}
              onChange={handleChange}
            />

            <FormField
              label="From"
              name="from_city"
              value={form.from_city}
              onChange={handleChange}
              required
              error={fieldErrors.from_city}
            />

            <FormField
              label="To"
              name="to_city"
              value={form.to_city}
              onChange={handleChange}
              required
              error={fieldErrors.to_city}
            />

            <label className="bilty-field">
              <span>Payment Type</span>
              <select
                name="payment_type"
                value={form.payment_type || "TO PAY"}
                onChange={handleChange}
              >
                <option value="TO PAY">TO PAY</option>
                <option value="PAID">PAID</option>
                <option value="TO BE BILLED">TO BE BILLED</option>
              </select>
            </label>

            <label className="bilty-checkbox">
              <input
                type="checkbox"
                name="owner_risk"
                checked={Boolean(form.owner_risk)}
                onChange={handleChange}
              />
              At Owner's Risk
            </label>
          </div>
        </Section>

        {/* ARTICLE DETAILS */}
        <Section title="ARTICLE DETAILS">
          <div className="bilty-article-grid">
            <FormField
              label="Articles / Packages"
              name="articles"
              type="number"
              min="1"
              value={form.articles}
              onChange={handleChange}
              required
              error={fieldErrors.articles}
            />

            <FormField
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="e.g. Saree"
            />

            <FormField
              label="Actual Weight (KG)"
              name="actual_weight"
              type="number"
              min="0"
              step="0.01"
              value={form.actual_weight}
              onChange={handleChange}
              required
              error={fieldErrors.actual_weight}
            />

            <FormField
              label="Rate (₹ / KG)"
              name="rate"
              type="number"
              min="0"
              step="0.01"
              value={form.rate}
              onChange={handleChange}
              required
              error={fieldErrors.rate}
            />

            <FormField
              label="Value (₹)"
              name="value"
              type="number"
              min="0"
              step="0.01"
              value={form.value}
              onChange={handleChange}
            />

            <FormField
              label="Chargeable Weight (KG)"
              name="chargeable_weight"
              type="number"
              min="0"
              step="0.01"
              value={form.chargeable_weight}
              onChange={handleChange}
            />
          </div>
        </Section>

        {/* CHARGES */}
        <div className="bilty-bottom-grid">
          <Section title="CHARGES (₹)">
            <div className="bilty-charge-row">
              <span>Freight (Rate × Weight)</span>
              <strong>{money(freight)}</strong>
            </div>

            <FormField
              label="Bilti Charge"
              name="bilti_charge"
              type="number"
              min="0"
              step="0.01"
              value={form.bilti_charge}
              onChange={handleChange}
            />

            <FormField
              label="Insurance Amount (Optional)"
              name="insurance"
              type="number"
              min="0"
              step="0.01"
              value={form.insurance}
              onChange={handleChange}
              placeholder="0.00"
            />

            <FormField
              label="Pick Amount (Optional)"
              name="pickup_charge"
              type="number"
              min="0"
              step="0.01"
              value={form.pickup_charge}
              onChange={handleChange}
              placeholder="0.00"
            />

            <FormField
              label="GST Amount (Optional)"
              name="gst"
              type="number"
              min="0"
              step="0.01"
              value={form.gst}
              onChange={handleChange}
              placeholder="0.00"
            />
          </Section>

          {/* TOTAL */}
          <div className="bilty-total">
            <h3>CHARGE SUMMARY</h3>

            <div className="total-row">
              <span>Freight</span>
              <strong>{money(freight)}</strong>
            </div>

            <div className="total-row">
              <span>Bilti Charge</span>
              <strong>{money(form.bilti_charge)}</strong>
            </div>

            <div className="total-row">
              <span>Insurance</span>
              <strong>{money(form.insurance)}</strong>
            </div>

            <div className="total-row">
              <span>Pick Amount</span>
              <strong>{money(form.pickup_charge)}</strong>
            </div>

            <div className="total-row">
              <span>GST</span>
              <strong>{money(form.gst)}</strong>
            </div>

            <div className="grand-total">
              <span>GRAND TOTAL</span>
              <strong>{money(grandTotal)}</strong>
            </div>

            <label className="bilty-field">
              <span>GST Payable By</span>
              <select
                name="gst_payable_by"
                value={form.gst_payable_by || "Consignee"}
                onChange={handleChange}
              >
                <option value="Consignee">Consignee</option>
                <option value="Consignor">Consignor</option>
                <option value="Transporter">Transporter</option>
              </select>
            </label>

            <FormField
              label="Entered By"
              name="entered_by"
              value={form.entered_by}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* FOOTER */}
        <footer className="bilty-footer">
          <p>
            SUBJECT TO VARANASI JURISDICTION.
            OTHER CONDITIONS OVERLEAF.
          </p>
          <strong>DEV PARCEL SERVICE</strong>
        </footer>

        {/* ACTIONS */}
        <div className="bilty-actions">
          <button
            type="button"
            className="btn-reset"
            onClick={handleReset}
            disabled={saving}
          >
            Reset
          </button>

          <button
            type="button"
            className="btn-print"
            onClick={() => generateBiltyPDF(form)}
            disabled={saving}
          >
            Download / Print Bilty
          </button>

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
            className="btn-submit"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : form.id
              ? "Save Changes"
              : "Submit Consignment"}
          </button>
        </div>
      </form>
    </div>
  );
}

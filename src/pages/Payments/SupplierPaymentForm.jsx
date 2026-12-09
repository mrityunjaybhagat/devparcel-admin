import React, { useEffect, useMemo, useState } from "react";
import FieldLabel from "../../components/forms/FieldLabel.jsx";
import SearchableSelect from "../../components/SearchableSelect.jsx";
import { getData } from "../../api/apiAxios.js";

const PAYMENT_MODES = [
  "Cash",
  "Bank Transfer",
  "UPI",
  "Cheque",
  "Other",
];

const today = () => new Date().toISOString().slice(0, 10);

export default function SupplierPaymentForm({
  formData,
  setFormData,
  onSubmit,
  onClose,
}) {
  const [suppliers, setSuppliers] = useState([]);
  const [purchases, setPurchases] = useState([]);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingRefs, setLoadingRefs] = useState(true);

  /*
   * Add mode:
   * Set today's date only when no date already exists.
   *
   * Edit mode:
   * Existing date remains untouched.
   */
  useEffect(() => {
    if (!formData.date) {
      setFormData((prev) => ({
        ...prev,
        date: today(),
      }));
    }
  }, [formData.date, setFormData]);

  /*
   * Load suppliers + purchases.
   */
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingRefs(true);

        const [supplierResponse, purchaseResponse] = await Promise.all([
          getData("suppliers?offset=0&limit=100"),
          getData("purchases?offset=0&limit=100"),
        ]);

        setSuppliers(supplierResponse.data || []);
        setPurchases(purchaseResponse.data || []);
      } catch (error) {
        console.error("Failed to load suppliers/purchases:", error);

        setFormError("Couldn't load suppliers and purchases.");
      } finally {
        setLoadingRefs(false);
      }
    };

    loadData();
  }, []);

  /*
   * Edit support.
   *
   * If an old Supplier Payment has purchase_id but supplier_id
   * is missing from formData, derive supplier from purchase.
   */
  useEffect(() => {
    if (
      loadingRefs ||
      formData.supplier_id ||
      !formData.purchase_id
    ) {
      return;
    }

    const purchase = purchases.find(
      (item) =>
        String(item.id) === String(formData.purchase_id)
    );

    if (!purchase?.supplier_id) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      supplier_id: purchase.supplier_id,
    }));
  }, [
    loadingRefs,
    purchases,
    formData.purchase_id,
    formData.supplier_id,
    setFormData,
  ]);

  /*
   * Once supplier is selected,
   * show only that supplier's purchases.
   */
  const filteredPurchases = useMemo(() => {
    if (!formData.supplier_id) {
      return [];
    }

    return purchases.filter(
      (purchase) =>
        String(purchase.supplier_id) ===
        String(formData.supplier_id)
    );
  }, [purchases, formData.supplier_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const handleSupplierChange = (value) => {
    setFormData((prev) => {
      let purchaseId = prev.purchase_id || "";

      /*
       * Preserve purchase during Edit if it belongs
       * to the selected supplier.
       *
       * Otherwise clear it.
       */
      if (purchaseId) {
        const selectedPurchase = purchases.find(
          (purchase) =>
            String(purchase.id) === String(purchaseId)
        );

        if (
          selectedPurchase &&
          String(selectedPurchase.supplier_id) !== String(value)
        ) {
          purchaseId = "";
        }
      }

      return {
        ...prev,
        supplier_id: value,
        purchase_id: purchaseId,
      };
    });

    if (fieldErrors.supplier_id) {
      setFieldErrors((prev) => ({
        ...prev,
        supplier_id: null,
      }));
    }
  };

  const handlePurchaseChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      purchase_id: value,
    }));

    if (fieldErrors.purchase_id) {
      setFieldErrors((prev) => ({
        ...prev,
        purchase_id: null,
      }));
    }
  };

  const validate = () => {
    const errors = {};

    if (!formData.supplier_id) {
      errors.supplier_id = "Supplier is required.";
    }

    /*
     * purchase_id is intentionally NOT required.
     *
     * Supplier can receive a general payment
     * without linking it to one purchase.
     */

    if (!formData.amount || Number(formData.amount) <= 0) {
      errors.amount = "Enter a valid amount.";
    }

    if (!formData.date) {
      errors.date = "Date is required.";
    }

    if (!formData.method) {
      errors.method = "Payment mode is required.";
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

    try {
      await onSubmit({
        ...formData,

        supplier_id: Number(formData.supplier_id),

        purchase_id: formData.purchase_id
          ? Number(formData.purchase_id)
          : null,

        amount: Number(formData.amount),

        reference_note:
          formData.reference_note || null,
      });
    } catch (error) {
      setFormError(
        error.message || "Couldn't save supplier payment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadingRefs) {
    return (
      <div className="loading-state">
        Loading suppliers and purchases…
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

      {/* SUPPLIER */}

      <div>
        <FieldLabel>Supplier</FieldLabel>

        <SearchableSelect
          options={suppliers}
          value={formData.supplier_id || ""}
          onChange={handleSupplierChange}
          placeholder="Search supplier..."
          getValue={(supplier) => supplier.id}
          getLabel={(supplier) => supplier.name}
        />

        {fieldErrors.supplier_id && (
          <div className="field-error">
            {fieldErrors.supplier_id}
          </div>
        )}
      </div>

      {/* PURCHASE — OPTIONAL */}

      <div>
        <FieldLabel>Purchase (Optional)</FieldLabel>

        <SearchableSelect
          options={filteredPurchases}
          value={formData.purchase_id || ""}
          onChange={handlePurchaseChange}
          placeholder={
            formData.supplier_id
              ? "Search purchase..."
              : "Select supplier first"
          }
          getValue={(purchase) => purchase.id}
          getLabel={(purchase) =>
            `${purchase.purchase_number} — ₹${Number(
              purchase.grand_total || 0
            ).toFixed(2)}`
          }
        />

        {fieldErrors.purchase_id && (
          <div className="field-error">
            {fieldErrors.purchase_id}
          </div>
        )}
      </div>

      {/* AMOUNT + DATE */}

      <div className="form-grid-2">

        <div>
          <FieldLabel>Amount Paid</FieldLabel>

          <input
            type="number"
            step="0.01"
            min="0.01"
            name="amount"
            className="text-input"
            value={formData.amount || ""}
            onChange={handleChange}
          />

          {fieldErrors.amount && (
            <div className="field-error">
              {fieldErrors.amount}
            </div>
          )}
        </div>

        <div>
          <FieldLabel>Date</FieldLabel>

          <input
            type="date"
            name="date"
            className="text-input"
            value={formData.date || ""}
            onChange={handleChange}
          />

          {fieldErrors.date && (
            <div className="field-error">
              {fieldErrors.date}
            </div>
          )}
        </div>

      </div>

      {/* PAYMENT MODE */}

      <div>
        <FieldLabel>Payment Mode</FieldLabel>

        <select
          name="method"
          className="select"
          value={formData.method || ""}
          onChange={handleChange}
        >
          <option value="">
            Select payment mode
          </option>

          {PAYMENT_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>

        {fieldErrors.method && (
          <div className="field-error">
            {fieldErrors.method}
          </div>
        )}
      </div>

      {/* REFERENCE */}

      <div>
        <FieldLabel>Reference / Note</FieldLabel>

        <input
          type="text"
          name="reference_note"
          className="text-input"
          value={formData.reference_note || ""}
          onChange={handleChange}
          placeholder="UPI ref, cheque number, note..."
        />
      </div>

      {/* ACTIONS */}

      <div className="action-row">

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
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
            : formData.id
            ? "Save Changes"
            : "Add Payment"}
        </button>

      </div>

    </form>
  );
}
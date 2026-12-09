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


export default function PaymentForm({
  formData,
  setFormData,
  onSubmit,
  onClose,
}) {
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingRefs, setLoadingRefs] = useState(true);


  /*
   * Load customers + invoices.
   *
   * Uses the same getData/apiAxios pattern already used
   * in this project.
   */
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingRefs(true);

        const [customerResponse, invoiceResponse] =
          await Promise.all([
            getData("customers?offset=0&limit=100"),
            getData("invoices?offset=0&limit=100"),
          ]);

        setCustomers(customerResponse.data || []);
        setInvoices(invoiceResponse.data || []);
      } catch (error) {
        console.error(
          "Failed to load customers/invoices:",
          error
        );

        setFormError(
          "Couldn't load customers and invoices."
        );
      } finally {
        setLoadingRefs(false);
      }
    };

    loadData();
  }, []);


  /*
   * EDIT MODE SUPPORT
   *
   * Existing payments currently contain invoice_id.
   * If customer_id is not present in formData,
   * derive the customer from the selected invoice.
   *
   * This does NOT change the payment in the database.
   * It only allows the correct customer to appear
   * when editing an existing payment.
   */
  useEffect(() => {
    if (
      loadingRefs ||
      formData.customer_id ||
      !formData.invoice_id
    ) {
      return;
    }

    const invoice = invoices.find(
      (item) =>
        String(item.id) ===
        String(formData.invoice_id)
    );

    if (!invoice?.customer_id) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      customer_id: invoice.customer_id,
    }));
  }, [
    loadingRefs,
    invoices,
    formData.invoice_id,
    formData.customer_id,
    setFormData,
  ]);


  /*
   * Only show invoices belonging to selected customer.
   *
   * If no customer has been selected yet,
   * don't show the entire invoice database.
   */
  const filteredInvoices = useMemo(() => {
    if (!formData.customer_id) {
      return [];
    }

    return invoices.filter(
      (invoice) =>
        String(invoice.customer_id) ===
        String(formData.customer_id)
    );
  }, [invoices, formData.customer_id]);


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


  /*
   * Customer changed manually.
   *
   * If the selected invoice belongs to another customer,
   * remove that invoice selection.
   *
   * This works for both Add and Edit.
   */
  const handleCustomerChange = (value) => {
    setFormData((prev) => {
      let invoiceId = prev.invoice_id || "";

      if (invoiceId) {
        const selectedInvoice = invoices.find(
          (invoice) =>
            String(invoice.id) === String(invoiceId)
        );

        if (
          selectedInvoice &&
          String(selectedInvoice.customer_id) !==
            String(value)
        ) {
          invoiceId = "";
        }
      }

      return {
        ...prev,
        customer_id: value,
        invoice_id: invoiceId,
      };
    });

    if (fieldErrors.customer_id) {
      setFieldErrors((prev) => ({
        ...prev,
        customer_id: null,
      }));
    }
  };


  const handleInvoiceChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      invoice_id: value,
    }));

    if (fieldErrors.invoice_id) {
      setFieldErrors((prev) => ({
        ...prev,
        invoice_id: null,
      }));
    }
  };


  const validate = () => {
    const errors = {};

    /*
     * Customer is required in the UI now.
     *
     * Backend still uses invoice_id for the actual
     * payment relationship.
     */
    if (!formData.customer_id) {
      errors.customer_id = "Customer is required.";
    }

    if (!formData.invoice_id) {
      errors.invoice_id = "Invoice is required.";
    }

    if (
      !formData.amount ||
      Number(formData.amount) <= 0
    ) {
      errors.amount = "Enter a valid amount.";
    }

    if (!formData.method) {
      errors.method =
        "Payment mode is required.";
    }

    if (!formData.date) {
      errors.date = "Date is required.";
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
      /*
       * IMPORTANT:
       *
       * customer_id is intentionally NOT being sent yet.
       *
       * Your current Payment backend is invoice-based.
       * We will change that separately when we implement:
       *
       * Customer Payment
       * + Optional Invoice
       * + Unallocated Customer Credit
       *
       * For now this keeps the existing backend working.
       */
      await onSubmit({
        ...formData,

        invoice_id: Number(
          formData.invoice_id
        ),

        amount: Number(
          formData.amount
        ),

        reference_note:
          formData.reference_note || null,
      });
    } catch (error) {
      setFormError(
        error.message ||
          "Couldn't save payment."
      );
    } finally {
      setSaving(false);
    }
  };


  if (loadingRefs) {
    return (
      <div className="loading-state">
        Loading customers and invoices…
      </div>
    );
  }


  return (
    <form
      onSubmit={handleSubmit}
      className="form-stack"
    >
      {formError && (
        <div className="error-banner">
          {formError}
        </div>
      )}


      {/* CUSTOMER */}

      <div>
        <FieldLabel>Customer</FieldLabel>

        <SearchableSelect
          options={customers}
          value={formData.customer_id || ""}
          onChange={handleCustomerChange}
          placeholder="Search customer..."
          getValue={(customer) =>
            customer.id
          }
          getLabel={(customer) =>
            customer.name
          }
        />

        {fieldErrors.customer_id && (
          <div className="field-error">
            {fieldErrors.customer_id}
          </div>
        )}
      </div>


      {/* INVOICE */}

      <div>
        <FieldLabel>Invoice</FieldLabel>

        <SearchableSelect
          options={filteredInvoices}
          value={formData.invoice_id || ""}
          onChange={handleInvoiceChange}
          placeholder={
            formData.customer_id
              ? "Search invoice..."
              : "Select customer first"
          }
          getValue={(invoice) =>
            invoice.id
          }
          getLabel={(invoice) =>
            `${
              invoice.invoice_number
            } — ₹${Number(
              invoice.grand_total || 0
            ).toFixed(2)}`
          }
        />

        {fieldErrors.invoice_id && (
          <div className="field-error">
            {fieldErrors.invoice_id}
          </div>
        )}
      </div>


      {/* AMOUNT + DATE */}

      <div className="form-grid-2">

        <div>
          <FieldLabel>
            Amount Received
          </FieldLabel>

          <input
            type="number"
            step="0.01"
            min="0.01"
            name="amount"
            className="text-input"
            value={
              formData.amount || ""
            }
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
            value={
              formData.date || ""
            }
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
        <FieldLabel>
          Payment Mode
        </FieldLabel>

        <select
          name="method"
          className="select"
          value={
            formData.method || ""
          }
          onChange={handleChange}
        >
          <option value="">
            Select payment mode
          </option>

          {PAYMENT_MODES.map(
            (mode) => (
              <option
                key={mode}
                value={mode}
              >
                {mode}
              </option>
            )
          )}
        </select>

        {fieldErrors.method && (
          <div className="field-error">
            {fieldErrors.method}
          </div>
        )}
      </div>


      {/* REFERENCE */}

      <div>
        <FieldLabel>
          Reference / Note
        </FieldLabel>

        <input
          type="text"
          name="reference_note"
          className="text-input"
          value={
            formData.reference_note ||
            ""
          }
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
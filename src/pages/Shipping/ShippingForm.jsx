import React, { useState } from "react";
import FieldLabel from "../../components/forms/FieldLabel.jsx";

export default function ShipmentForm({
  formData,
  setFormData,
  onSubmit,
  onClose,
}) {
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: null,
    }));
  };

  const validate = () => {
    const errors = {};

    if (!formData.origin_city?.trim()) {
      errors.origin_city = "Pickup location is required.";
    }

    if (!formData.destination_city?.trim()) {
      errors.destination_city = "Drop location is required.";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const errors = validate();

    setFieldErrors(errors);
    setFormError("");

    if (Object.keys(errors).length > 0) return;

    setSaving(true);

    try {
      await onSubmit({
        ...formData,
        packages:
          formData.packages === "" || formData.packages == null
            ? null
            : Number(formData.packages),
        company: formData.company || null,
        email: formData.email || null,
        notes: formData.notes || null,
      });
    } catch (error) {
      const response = error.response?.data;

      if (response?.errors) {
        setFieldErrors(
          Object.fromEntries(
            Object.entries(response.errors).map(([field, messages]) => [
              field,
              Array.isArray(messages) ? messages[0] : messages,
            ])
          )
        );
      }

      setFormError(
        response?.message || error.message || "Couldn't save shipment."
      );
    } finally {
      setSaving(false);
    }
  };

  const renderField = (name, label, placeholder, attributes = {}) => (
    <div>
      <FieldLabel>{label}</FieldLabel>

      <input
        type="text"
        name={name}
        className="text-input"
        value={formData[name] ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
        {...attributes}
      />

      {fieldErrors[name] && (
        <div className="field-error">{fieldErrors[name]}</div>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="form-stack">
      {formError && (
        <div className="error-banner">{formError}</div>
      )}

      <div className="form-grid-2">
        {renderField("name", "Name", "Full name")}

        {renderField("company", "Company Name", "Business name")}
      </div>

      <div className="form-grid-2">
        {renderField("mobile", "Mobile Number", "Mobile number", {
          type: "tel",
        })}

        {renderField("email", "Email", "you@company.com", {
          type: "email",
        })}
      </div>

      <div className="form-grid-2">
        {renderField(
          "origin_city",
          "Pickup Location",
          "e.g. Ahmedabad"
        )}

        {renderField("pickup_pin", "Pickup PIN", "PIN code")}
      </div>

      <div className="form-grid-2">
        {renderField(
          "destination_city",
          "Drop Location",
          "e.g. Pune"
        )}

        {renderField("drop_pin", "Drop PIN", "PIN code")}
      </div>

      {renderField(
        "parcel_type",
        "Parcel / Goods Type",
        "e.g. Cartons, Machinery Parts"
      )}

      <div className="form-grid-2">
        {renderField("weight", "Approximate Weight", "e.g. 50 kg")}

        {renderField("packages", "Number of Packages", "e.g. 4", {
          type: "number",
          min: 1,
          step: 1,
        })}
      </div>

      <div>
        <FieldLabel>Notes</FieldLabel>

        <textarea
          name="notes"
          className="text-input"
          rows={3}
          value={formData.notes || ""}
          onChange={handleChange}
          placeholder="Anything our team should know about this shipment"
        />

        {fieldErrors.notes && (
          <div className="field-error">{fieldErrors.notes}</div>
        )}
      </div>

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
            : formData.id
            ? "Save Changes"
            : "Add Shipment"}
        </button>
      </div>
    </form>
  );
}
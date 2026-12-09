import React, { useState } from "react";
import FieldLabel from "../../components/forms/FieldLabel.jsx";

export default function BranchForm({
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

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const validate = () => {
    const errors = {};

    if (!formData.name?.trim()) {
      errors.name = "Branch name is required.";
    }

    if (
      formData.rate === "" ||
      formData.rate === null ||
      formData.rate === undefined ||
      !Number.isFinite(Number(formData.rate)) ||
      Number(formData.rate) < 0
    ) {
      errors.rate = "Please enter a valid rate.";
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
      await onSubmit(formData);
    } catch (err) {
      setFormError(err.message || "Couldn't save this branch.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-stack">

      {formError && (
        <div className="error-banner">{formError}</div>
      )}

      <div>
        <FieldLabel>Branch Name</FieldLabel>

        <input
          name="name"
          className="text-input"
          value={formData.name || ""}
          onChange={handleChange}
          placeholder="Enter branch name"
        />

        {fieldErrors.name && (
          <div className="field-error">
            {fieldErrors.name}
          </div>
        )}
      </div>

      <div>
        <FieldLabel>Rate</FieldLabel>

        <input
          name="rate"
          type="number"
          min="0"
          step="0.01"
          className="text-input"
          value={formData.rate ?? ""}
          onChange={handleChange}
          placeholder="Enter rate"
        />

        {fieldErrors.rate && (
          <div className="field-error">
            {fieldErrors.rate}
          </div>
        )}
      </div>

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
          {saving ? "Saving…" : "Save Branch"}
        </button>

      </div>

    </form>
  );
}
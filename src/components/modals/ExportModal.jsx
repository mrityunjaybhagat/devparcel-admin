import React, { useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import { Download } from "lucide-react";
import { exportData } from "../../api/apiAxios";
export default function ExportButton({ module }) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    try {
      setLoading(true);

      const file = await exportData(`export/${module}`);

      const url = window.URL.createObjectURL(file);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${module}.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Export failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline-success"
      size="sm"
      onClick={handleExport}
      disabled={loading}
    >
      {loading ? (
        <Spinner size="sm" animation="border" />
      ) : (
        <>
          <Download size={16} className="me-1" />
          Export
        </>
      )}
    </Button>
  );
}
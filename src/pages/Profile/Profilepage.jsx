import React, { useEffect, useState } from "react";
import {
  User as UserIcon,
  Mail,
  Shield,
  Phone,
  Pencil,
} from "lucide-react";

//import EditProfileForm from "../../components/admin/EditProfileForm.jsx";
import FormDrawer from "../../components/common/FormDrawer.jsx";
import { getData } from "../../api/apiAxios.js";
import EditProfileForm from "../Admin/Editprofileform.jsx";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getData("me");

      setUser(response.user ?? response);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  if (loading) {
    return (
      <div style={{ maxWidth: 560 }}>
        <h1 className="page-title">My Profile</h1>
        <p className="page-sub">Loading profile...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 560 }}>
      <div className="page-head-row">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-sub">Your account details.</p>
        </div>

        <button
          className="btn btn-primary btn-sm"
          onClick={() => setEditOpen(true)}
        >
          <Pencil size={13} />
          Edit Profile
        </button>
      </div>

      {error && (
        <div className="login-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="box">
        <div
          className="box-body"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <UserIcon size={15} color="var(--muted)" />

            <div>
              <div className="field-label" style={{ marginBottom: 2 }}>
                Name
              </div>

              <div style={{ fontSize: 14.5, color: "var(--text)" }}>
                {user?.name || "—"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Mail size={15} color="var(--muted)" />

            <div>
              <div className="field-label" style={{ marginBottom: 2 }}>
                Email
              </div>

              <div style={{ fontSize: 14.5, color: "var(--text)" }}>
                {user?.email || "—"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Phone size={15} color="var(--muted)" />

            <div>
              <div className="field-label" style={{ marginBottom: 2 }}>
                Phone
              </div>

              <div style={{ fontSize: 14.5, color: "var(--text)" }}>
                {user?.phone || "—"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Shield size={15} color="var(--muted)" />

            <div>
              <div className="field-label" style={{ marginBottom: 2 }}>
                User Type
              </div>

              <div style={{ fontSize: 14.5, color: "var(--text)" }}>
                {user?.user_type?.name || "Unassigned"}
              </div>
            </div>
          </div>
        </div>
      </div>

      <FormDrawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
      >
        <EditProfileForm
          user={user}
          onCancel={() => setEditOpen(false)}
          onSuccess={(updated) => {
            setUser(updated);
            setEditOpen(false);
          }}
        />
      </FormDrawer>
    </div>
  );
}
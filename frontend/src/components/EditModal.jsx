import { useState } from "react";
import { API } from "../api";

export default function EditModal({ data, endpoint, onClose, onSaved }) {
  const [form, setForm] = useState(data);

  const handleSave = async () => {
    await API.put(`/${endpoint}/${data._id}`, form);
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
      <div className="bg-white p-6 rounded w-96 space-y-3">
        <h3 className="text-lg font-semibold">Edit</h3>

        {["name", "company", "jobTitle", "email", "phone"].map(field => (
          <input
            key={field}
            value={form[field] || ""}
            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            placeholder={field}
            className="border p-2 w-full"
          />
        ))}

        <div className="flex justify-end gap-2">
          <button onClick={onClose}>Cancel</button>
          <button
            onClick={handleSave}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

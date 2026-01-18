import { useState } from "react";
import { API } from "../api";
import EditModal from "./EditModal";

export default function LeadTable({ leads, refresh }) {
  const [editLead, setEditLead] = useState(null);

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-xl font-semibold mb-3">Leads</h2>

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Name</th>
            <th className="border p-2">Company</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          {leads.map(lead => (
            <tr key={lead._id}>
              <td className="border p-2">{lead.name}</td>
              <td className="border p-2">{lead.company}</td>
              <td className="border p-2">{lead.status}</td>
              <td className="border p-2">
                <button
                  onClick={() => setEditLead(lead)}
                  className="bg-yellow-500 text-white px-2 py-1 rounded"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editLead && (
        <EditModal
          data={editLead}
          endpoint="leads"
          onClose={() => setEditLead(null)}
          onSaved={refresh}
        />
      )}
    </div>
  );
}

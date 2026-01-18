import { useState } from "react";
import { API } from "../api";
import EditModal from "./EditModal";

export default function CardTable({ cards, refresh, refreshLeads }) {
  const [editCard, setEditCard] = useState(null);

  const deleteCard = async (id) => {
    await API.delete(`/cards/${id}`);
    refresh();
  };

  const convertToLead = async (id) => {
    await API.post(`/leads/convert/${id}`);
    refresh();
    refreshLeads();
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-xl font-semibold mb-3">CRM Contacts</h2>

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Name</th>
            <th className="border p-2">Company</th>
            <th className="border p-2">Email</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          {cards.map(card => (
            <tr key={card._id}>
              <td className="border p-2">{card.name}</td>
              <td className="border p-2">{card.company}</td>
              <td className="border p-2">{card.email}</td>
              <td className="border p-2 space-x-2">
                <button
                  onClick={() => setEditCard(card)}
                  className="bg-yellow-500 text-white px-2 py-1 rounded"
                >
                  Edit
                </button>

                {!card.converted && (
                  <button
                    onClick={() => convertToLead(card._id)}
                    className="bg-green-600 text-white px-2 py-1 rounded"
                  >
                    Convert
                  </button>
                )}

                <button
                  onClick={() => deleteCard(card._id)}
                  className="bg-red-600 text-white px-2 py-1 rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editCard && (
        <EditModal
          data={editCard}
          endpoint="cards"
          onClose={() => setEditCard(null)}
          onSaved={refresh}
        />
      )}
    </div>
  );
}

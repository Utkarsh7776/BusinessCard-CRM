import { API } from "../api";

export default function UploadCard({ refresh }) {
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData();

    form.append("front", e.target.front.files[0]);
    if (e.target.back.files[0]) {
      form.append("back", e.target.back.files[0]);
    }

    await API.post("/cards", form);
    alert("Scan successful. Added to CRM.");
    refresh();
    e.target.reset();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded shadow flex flex-wrap gap-3 items-center"
    >
      <input type="file" name="front" required />
      <input type="file" name="back" />
      <button className="bg-blue-600 text-white px-4 py-2 rounded">
        Scan & Save
      </button>
    </form>
  );
}

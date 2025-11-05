import { useState } from "react";
import { apiRequest, getToken } from "../api/client";

export default function ExhibitorApply() {
  const [expoId, setExpoId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [msg, setMsg] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    const data = await apiRequest("/api/exhibitors/apply", {
      method: "POST",
      token: getToken(),
      body: { expoId, companyName }
    });
    setMsg("Application submitted.");
  };

  return (
    <div>
      <h2>Apply as Exhibitor</h2>
      <form onSubmit={onSubmit}>
        <input placeholder="Expo ID" value={expoId} onChange={(e) => setExpoId(e.target.value)} />
        <input placeholder="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        <button type="submit">Apply</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}



const DB_URL = "https://battle-9afcd-default-rtdb.asia-southeast1.firebasedatabase.app";

module.exports = async function handler(req, res) {
  const room = String(req.query.room || "battle_line_public_1").replace(/[^a-zA-Z0-9_-]/g, "_");
  const targetUrl = `${DB_URL}/rooms/${room}.json`;

  try {
    if (req.method === "GET") {
      const fbRes = await fetch(targetUrl);
      if (!fbRes.ok) {
        const text = await fbRes.text();
        return res.status(fbRes.status).json({ error: `Firebase読込エラー (${fbRes.status}): ${text}` });
      }
      const data = await fbRes.json();
      return res.status(200).json({ data });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const fbRes = await fetch(targetUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body.state),
      });
      if (!fbRes.ok) {
        const text = await fbRes.text();
        return res.status(fbRes.status).json({ error: `Firebase書込エラー (${fbRes.status}): ${text}` });
      }
      const data = await fbRes.json();
      return res.status(200).json({ data });
    }

    return res.status(405).json({ error: "Method Not Allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/health`)
      .then((res) => res.json())
      .then((data) => setStatus(`${data.status}, database ${data.database}`))
      .catch(() => setStatus("cannot reach the backend"));
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-purple-800">HerConnect</h1>
      <p className="mt-2">Support. Safety. Opportunities.</p>
      <p className="mt-6">Backend status: {status}</p>
    </main>
  );
}
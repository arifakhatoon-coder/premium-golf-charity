"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TestLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const signup = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) setMsg("❌ " + error.message);
    else setMsg("✅ Signup successful");
  };

  const login = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) setMsg("❌ " + error.message);
    else setMsg("✅ Login success: " + data.user.email);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Test Login</h2>

      <input
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />
      <br />

      <input
        placeholder="Password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <br />

      <button onClick={signup}>Sign Up</button>
      <button onClick={login}>Login</button>

      <p>{msg}</p>
    </div>
  );
}
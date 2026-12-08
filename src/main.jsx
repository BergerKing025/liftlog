import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";

window.storage = {
  get: async (t) => {
    let s = localStorage.getItem(t);
    if (s === null) {
      throw new Error("not found");
    }
    return {
      key: t,
      value: s,
    };
  },
  set: async (t, s) => {
    localStorage.setItem(t, s);
    return {
      key: t,
      value: s,
    };
  },
  delete: async (t) => {
    localStorage.removeItem(t);
    return {
      key: t,
      deleted: true,
    };
  },
};

createRoot(document.getElementById("root")).render(<App />);

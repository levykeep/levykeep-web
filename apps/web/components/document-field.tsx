"use client";

import { useId, useState } from "react";

interface DocumentFieldProps {
  label: string;
  name: string;
  hint?: string;
}

/** Takes a file, or typed text for records that have no file. Read it with `hashField`. */
export function DocumentField({
  label,
  name,
  hint = "Your document is not uploaded. Only its fingerprint goes on chain, so keep this exact copy: an edited or re-saved one will not match.",
}: DocumentFieldProps) {
  const id = useId();
  const [typing, setTyping] = useState(false);
  const input = { id, name, required: true, "aria-describedby": `${id}-hint` };
  const swap = typing ? "Choose a file instead" : "Type text instead";
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {typing ? <textarea rows={3} {...input} /> : <input type="file" {...input} />}
      <button type="button" className="link" aria-label={`${swap}: ${label}`} onClick={() => setTyping(!typing)}>{swap}</button>
      <p id={`${id}-hint`} className="hint">{hint}</p>
    </div>
  );
}

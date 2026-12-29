"use client";

import { useEffect, useId, useRef } from "react";

export default function Dialog({ title, children, onClose, busy = false }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialogRef.current;
    if (!element.open) element.showModal();
    return () => { if (element.open) element.close(); };
  }, []);

  return (
    <dialog ref={dialogRef} className="app-dialog" aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
      <button className="ghost close" type="button" onClick={onClose} disabled={busy}>Close</button>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}

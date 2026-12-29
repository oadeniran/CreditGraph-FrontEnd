const paths = {
  markets: "M4 8h15l-3-3M20 16H5l3 3",
  pool: "M3 5h18v14H3zM12 9a3 3 0 100 6 3 3 0 100-6zM12 9V7M12 17v-2",
  credit: "M12 4v16M8 20h8M4 8h16M6 8l-3 6h6zM18 8l-3 6h6z",
  identity: "M4 6h16v12H4zM8 15h3M14 10h3m-3 4h3M10 10a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  vouches: "M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M17 4a3 3 0 0 1 0 6m4 10v-2a4 4 0 0 0-3-3.85M12.5 7A3.5 3.5 0 1 1 5.5 7a3.5 3.5 0 0 1 7 0Z",
  activity: "M12 7v5l3 2m-3-10a8 8 0 1 1-7.5 5.2M4 4v5h5",
  docs: "M4 5h5a3 3 0 0 1 3 3v12a4 4 0 0 0-3-2H4zM20 5h-5a3 3 0 0 0-3 3v12a4 4 0 0 1 3-2h5z",
  network: "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 5v8m-3-6 3-2 3 2m-6 4 3 2 3-2",
  wallet: "M4 7V6a2 2 0 0 1 2-2h11v3M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm16 5h-5a2 2 0 0 0 0 4h5m-4.5-2h.1",
  chevron: "m6 9 6 6 6-6",
  check: "m5 12 4 4L19 6",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  link: "M8 16 17 7m-8 0h8v8",
  brand: "M12 2.6 20 7v10l-8 4.4L4 17V7l8-4.4Zm4 6.2L12 6.6 8 8.8v6.4l4 2.2 4-2.2v-3.1h-4",
};

export function Icon({ name, size = 18 }) {
  if (!Object.hasOwn(paths, name)) return null;
  return (
    <svg className="cg-icon" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Brand() {
  return <span className="brand"><span className="logo"><Icon name="brand" size={20} /></span>CreditGraph</span>;
}

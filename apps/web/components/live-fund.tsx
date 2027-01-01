"use client";

import { DEMO_ESTATE, levykeep } from "@/lib/levykeep";
import { useLoad } from "@/lib/use-load";
import { FundBar } from "./fund-bar";

export function LiveFund() {
  const { data, error } = useLoad(
    () => Promise.all([levykeep.estate(DEMO_ESTATE), levykeep.fund(DEMO_ESTATE)]),
    "demo",
  );
  return (
    <aside className="panel live" aria-label="Demo estate balances">
      {data ? (
        <>
          <p className="panel-title">{data[0].name}</p>
          <FundBar fund={data[1]} />
          <p className="hint">Read from Stellar testnet just now.</p>
        </>
      ) : (
        <p className="hint">{error ?? "Reading the demo estate from Stellar…"}</p>
      )}
    </aside>
  );
}

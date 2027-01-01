import { type Fund, formatAmount } from "@levykeep/sdk";
import { tokenName } from "@/lib/levykeep";

/** The two balances drawn to scale, so the locked part is visible at a glance. */
export function FundBar({ fund }: { fund: Fund }) {
  const total = fund.operating + fund.reserve;
  const share = total === 0n ? fund.reserve_bps / 100 : Number((fund.reserve * 10_000n) / total) / 100;
  const unit = tokenName(fund.token);
  return (
    <div className="fund">
      <div className="fund-track" aria-hidden="true">
        <div className="fund-operating" style={{ flexGrow: 100 - share }} />
        <div className="fund-reserve" style={{ flexGrow: share }} />
      </div>
      <dl className="fund-figures">
        <div>
          <dt><i className="key operating" />Running costs</dt>
          <dd>{formatAmount(fund.operating)} <small>{unit}</small></dd>
          <dd className="hint">The manager can spend this</dd>
        </div>
        <div>
          <dt><i className="key reserve" />Locked reserve</dt>
          <dd>{formatAmount(fund.reserve)} <small>{unit}</small></dd>
          <dd className="hint">Only owners can release this, by vote</dd>
        </div>
      </dl>
    </div>
  );
}

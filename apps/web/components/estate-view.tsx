"use client";

import { formatAmount, type Fund, LevykeepError, parseAmount, TESTNET } from "@levykeep/sdk";
import { useSearchParams } from "next/navigation";
import { hashField } from "@/lib/documents";
import { DAY, describePeriod, explorerUrl, levykeep, shortAddress, tokenName } from "@/lib/levykeep";
import { useLoad } from "@/lib/use-load";
import { useWallet } from "@/lib/wallet";
import { Action, AddressField, Field, text } from "./action";
import { Activity } from "./activity";
import { DocumentCheck } from "./document-check";
import { DocumentField } from "./document-field";
import { FundBar } from "./fund-bar";
import { Job } from "./job";
import { People } from "./people";
import { RecoveryPanel } from "./recovery";

/** The weight of a unit that pays the standard charge. */
const FULL_WEIGHT = 10_000;
const FUND_NOT_OPEN = 1;

async function loadFund(id: bigint): Promise<Fund | undefined> {
  try {
    return await levykeep.fund(id);
  } catch (cause) {
    if (cause instanceof LevykeepError && cause.code === FUND_NOT_OPEN) return undefined;
    throw cause;
  }
}

async function loadEstate(id: bigint) {
  const estate = await levykeep.estate(id);
  const [fund, levy, units, works, committed, recovery, recoverySecs] = await Promise.all([
    loadFund(id),
    levykeep.levy(id),
    levykeep.unitsOf(id, estate.unit_count),
    levykeep.worksOf(id),
    levykeep.committed(id),
    levykeep.recoveryOf(id),
    levykeep.recoverySecs(),
  ]);
  const [due, backing] = await Promise.all([
    Promise.all(units.map((unit) => levykeep.balanceDue(id, unit.id))),
    Promise.all(units.map((unit) => levykeep.chairVoteOf(id, unit.id))),
  ]);
  const jobs = await Promise.all(
    works.map(async ({ id: workId, work }) => ({
      id: workId,
      work,
      quotes: await levykeep.quotesOf(workId, work.quote_count),
      votes: await Promise.all(units.map((unit) => levykeep.voteOf(workId, unit.id))),
    })),
  );
  return { estate, fund, levy, committed, recovery, recoverySecs, units: units.map((unit, i) => ({ ...unit, due: due[i]!, backs: backing[i] })), jobs };
}

export type EstateData = Awaited<ReturnType<typeof loadEstate>>;

export function EstateView() {
  const raw = useSearchParams().get("id") ?? "";
  if (!/^[1-9]\d{0,17}$/.test(raw)) return <h1>That is not an estate number.</h1>;
  return <EstateDetail id={BigInt(raw)} />;
}

function EstateDetail({ id }: { id: bigint }) {
  const { signer } = useWallet();
  const { data, error, refresh } = useLoad(() => loadEstate(id), id.toString());
  if (!data) {
    return error ? (
      <><h1>Estate {id.toString()}</h1><p className="notice bad" role="alert">{error}</p></>
    ) : (
      <p role="status">Reading estate {id.toString()} from Stellar…</p>
    );
  }

  const { estate, fund, levy, committed, recovery, recoverySecs, units, jobs } = data;
  const isChair = signer?.address === estate.chair;
  const isManager = signer?.address === estate.manager;
  const mine = units.filter(({ unit }) => unit.owner === signer?.address);
  const roles = [isChair && "the chair", isManager && "the manager", mine.length > 0 && `the owner of ${mine.map(({ unit }) => unit.label).join(", ")}`].filter(Boolean);
  const unit = fund ? tokenName(fund.token) : "";
  const weighted = units.some((entry) => entry.unit.weight !== FULL_WEIGHT);

  return (
    <>
      <div className="title-row">
        <h1>{estate.name}</h1>
        <p className="hint">
          Estate {id.toString()}. Chair <Account address={estate.chair} />, manager <Account address={estate.manager} />.
        </p>
        {signer && <p className="you">{roles.length > 0 ? `You are ${roles.join(" and ")}.` : "You have no role in this estate, but anyone can read it."}</p>}
      </div>
      {error && <p className="notice bad" role="alert">{error}</p>}
      {recovery && mine.some((unit) => unit.id === recovery.unit_id) && (
        <p className="notice bad" role="alert">Someone has asked to move your unit to another account. If you did not agree to this, stop it under <a href="#recovery">Recover a unit</a>.</p>
      )}

      {!estate.sealed && (
        <section className="panel">
          <h2>Units are still being added</h2>
          <p>Sealing fixes the list and each unit’s share of the charge for good, so nobody can add units later to win a vote. The fund opens after that.</p>
          {isChair && (
            <div className="columns">
              <Action label="Add unit" pending="Adding…" onDone={refresh} run={(s, f) => levykeep.addUnit(s, id, text(f, "label"), text(f, "owner"))}>
                <Field label="Unit name" name="label" maxLength={64} placeholder="Flat 1" />
                <AddressField label="Owner’s account" name="owner" />
              </Action>
              {units.length > 0 && (
                <Action label="Save share" pending="Saving…" quiet onDone={refresh} run={(s, f) => levykeep.setWeight(s, id, Number(text(f, "unit")), Math.round(Number(text(f, "share")) * 100))}>
                  <div className="field">
                    <label htmlFor="share-unit">Unit that pays more or less</label>
                    <select id="share-unit" name="unit">
                      {units.map((entry) => <option key={entry.id} value={entry.id}>{entry.unit.label}</option>)}
                    </select>
                  </div>
                  <Field label="Share of the charge (%)" name="share" type="number" min="0.01" max="10000" step="0.01" placeholder="150" hint="Every unit pays 100% unless you change it, for example by floor area. Shares are fixed once you seal the list. Each unit still has one vote." />
                </Action>
              )}
              {units.length > 0 && <Action label={`Seal ${units.length} unit${units.length === 1 ? "" : "s"}`} pending="Sealing…" quiet onDone={refresh} run={(s) => levykeep.sealUnits(s, id)} />}
            </div>
          )}
        </section>
      )}

      {estate.sealed && !fund && (
        <section className="panel">
          <h2>The fund is not open yet</h2>
          {isChair ? (
            <Action label="Open the fund" pending="Opening…" onDone={refresh} run={(s, f) => levykeep.openFund(s, id, TESTNET.nativeToken, Math.round(Number(text(f, "share")) * 100))}>
              <Field label="Share locked in the reserve (%)" name="share" type="number" min="0.01" max="100" step="0.01" defaultValue="20" hint="You can raise this later but never lower it." />
            </Action>
          ) : (
            <p>The chair needs to open it.</p>
          )}
        </section>
      )}

      {fund && (
        <section className="panel">
          <FundBar fund={fund} />
          <p>
            {fund.reserve_bps / 100}% of each payment goes to the reserve.{" "}
            {levy ? `${weighted ? "The full charge is" : "Each unit owes"} ${formatAmount(levy.amount)} ${unit} every ${describePeriod(levy.period)}.` : "No service charge is set yet."}
            {levy && weighted && " Each unit pays the share shown in the list below."}
            {committed > 0n && ` ${formatAmount(committed)} ${unit} of the reserve is set aside for jobs under way.`}
          </p>
          <div className="columns">
            {isChair && (
              <Action label={levy ? "Change the charge" : "Set the charge"} pending="Saving…" quiet onDone={refresh} run={(s, f) => levykeep.setLevy(s, id, parseAmount(text(f, "amount")), BigInt(text(f, "days")) * DAY)}>
                <Field label={weighted ? `Full charge (${unit})` : `Charge per unit (${unit})`} name="amount" inputMode="decimal" placeholder="100" hint={weighted ? "What a unit with a 100% share pays." : undefined} />
                <Field label="Days between charges" name="days" type="number" min="1" max="366" defaultValue="30" hint={levy ? "Starts at the next due date." : undefined} />
              </Action>
            )}
            {isChair && fund.reserve_bps < 10_000 && (
              <Action label="Raise the reserve share" pending="Saving…" quiet onDone={refresh} run={(s, f) => levykeep.raiseReserveShare(s, id, Math.round(Number(text(f, "share")) * 100))}>
                <Field label="New reserve share (%)" name="share" type="number" min={(fund.reserve_bps + 1) / 100} max="100" step="0.01" hint="Applies to future payments. It can never be lowered again." />
              </Action>
            )}
            {isManager && (
              <Action
                label="Pay a running cost"
                pending="Paying…"
                quiet
                onDone={refresh}
                run={async (s, f) => levykeep.spendOperating(s, id, text(f, "to"), parseAmount(text(f, "amount")), await hashField(f, "document"))}
              >
                <AddressField label="Pay to" name="to" />
                <Field label={`Amount (${unit})`} name="amount" inputMode="decimal" />
                <DocumentField label="Invoice" name="document" />
              </Action>
            )}
          </div>
        </section>
      )}

      <section>
        <h2>Jobs</h2>
        {jobs.length === 0 && <p>No repairs have been proposed.</p>}
        {jobs.map((job) => (
          <Job key={job.id.toString()} job={job} units={units} unitName={unit} isChair={isChair} isManager={isManager} onDone={refresh} />
        ))}
        {fund && (isChair || isManager) && (
          <div className="panel">
            <h3>Propose a job</h3>
            <Action label="Propose" pending="Proposing…" onDone={refresh} run={async (s, f) => levykeep.propose(s, id, text(f, "title"), await hashField(f, "scope"))}>
              <Field label="What needs doing" name="title" maxLength={96} placeholder="Replace borehole pump" />
              <DocumentField label="Scope of work" name="scope" />
            </Action>
          </div>
        )}
      </section>

      {(jobs.length > 0 || fund) && <DocumentCheck estateId={id} jobs={jobs} unitName={unit} />}

      <section>
        <h2>Units</h2>
        <div className="scroll">
          <table>
            <thead><tr><th>Unit</th><th>Owner</th>{weighted && <th className="num">Share of charge</th>}<th className="num">Balance</th>{fund && signer && <th>Pay</th>}</tr></thead>
            <tbody>
              {units.map(({ id: unitId, unit: home, due }) => (
                <tr key={unitId}>
                  <td>{home.label}</td>
                  <td><Account address={home.owner} /></td>
                  {weighted && <td className="num">{home.weight / 100}%</td>}
                  <td className="num">{due > 0n ? `Owes ${formatAmount(due)}` : due < 0n ? `${formatAmount(-due)} ahead` : "Paid up"}</td>
                  {fund && signer && (
                    <td>
                      <Action label="Pay" pending="Paying…" quiet onDone={refresh} run={(s, f) => levykeep.pay(s, id, unitId, parseAmount(text(f, "amount")))}>
                        <input name="amount" aria-label={`Amount for ${home.label} in ${unit}`} inputMode="decimal" required placeholder={due > 0n ? formatAmount(due).replaceAll(",", "") : "Amount"} />
                      </Action>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {estate.sealed && <People id={id} estate={estate} units={units} mine={mine} isChair={isChair} onDone={refresh} />}

      {estate.sealed && <RecoveryPanel id={id} recovery={recovery} waitSecs={recoverySecs} units={units} isChair={isChair} onDone={refresh} />}

      <Activity estateId={id} version={data} />
    </>
  );
}

export function Account({ address }: { address: string }) {
  const { practice } = useWallet();
  const role = Object.entries(practice).find(([, value]) => value === address)?.[0];
  return <a className="address" href={explorerUrl(address.startsWith("C") ? "contract" : "account", address)} title={address}>{role ? `Practice ${role}` : shortAddress(address)}</a>;
}

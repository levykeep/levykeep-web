import Link from "next/link";
import { LiveFund } from "@/components/live-fund";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>Your estate’s repair money, locked until the owners say so.</h1>
          <p className="lead">
            Levykeep collects service charges and puts part of every payment in a reserve. The manager runs the estate from
            the rest. Reserve money moves only when more than half the units vote for a quoted repair.
          </p>
          <p className="buttons">
            <Link className="button" href="/estate/?id=1">See the demo estate</Link>
            <Link className="button quiet" href="/new/">Set up an estate</Link>
          </p>
        </div>
        <LiveFund />
      </section>

      <section>
        <h2>How a repair gets paid</h2>
        <ol className="steps">
          <li><h3>The manager collects quotes</h3><p>Every job needs at least two, from different contractors. The chair and the manager cannot quote.</p></li>
          <li><h3>Owners vote</h3><p>Each unit has one vote. The job passes once more than half of all units say yes.</p></li>
          <li><h3>The chair confirms the work</h3><p>The contractor named in the vote is paid the quoted amount, straight from the reserve.</p></li>
        </ol>
      </section>

      <section>
        <h2>What the contract refuses</h2>
        <ul className="refusals">
          <li>Spending the reserve on running costs</li>
          <li>Lowering the share that goes to the reserve</li>
          <li>Adding units after the list is sealed, to swing a vote</li>
          <li>Paying a contractor the owners did not approve</li>
        </ul>
      </section>

      <section>
        <h2>Open an estate</h2>
        <form action="estate/" className="inline">
          <label htmlFor="estate-id">Estate number</label>
          <input id="estate-id" name="id" inputMode="numeric" pattern="[1-9][0-9]*" title="A whole number, such as 1" required />
          <button type="submit">Open</button>
        </form>
      </section>
    </>
  );
}

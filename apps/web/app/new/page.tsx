import type { Metadata } from "next";
import { NewEstate } from "@/components/new-estate";

export const metadata: Metadata = { title: "Set up an estate" };

export default function NewEstatePage() {
  return (
    <>
      <h1>Set up an estate</h1>
      <p className="lead">You become the chair. You will add units and open the fund on the next page.</p>
      <NewEstate />
    </>
  );
}

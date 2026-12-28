import Link from "next/link";

export const metadata = { title: "Page not found | Yash Raj Sharma" };

export default function NotFound() {
  return (
    <main className="lost">
      <h1 className="display">Nothing at this address.</h1>
      <p>The page may have moved. The work is all on the home page.</p>
      <Link className="plate-link" href="/#work">See the work</Link>
    </main>
  );
}

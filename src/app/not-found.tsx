import Link from "next/link";
import Drawing from "../components/drawing";

export const metadata = { title: "Page not found | Yash Raj Sharma" };

export default function NotFound() {
  return (
    <main className="lost wrap" data-room="method" id="main">
      <Drawing stage={2} />
      <h1>This one never left the drawing board.</h1>
      <p>There is no page at this address. It may have moved, or the link may have a typing mistake.</p>
      <div className="acts"><Link className="btn" href="/work">See finished work</Link><Link className="text-link" href="/">Back to the workshop</Link></div>
    </main>
  );
}

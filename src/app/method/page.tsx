import Link from "next/link";
import Checklist from "../../components/checklist";
import Drawing from "../../components/drawing";
import { meta } from "../../lib/meta";

export const metadata = meta("Method | Yash Raj Sharma", "How a product is made here, in five steps, with a checklist you can copy and use on your own project.", "/method", "method");

export default function Method() {
  return (
    <main data-room="method" id="main">
      <section className="board wrap">
        <h1>The drawing comes first.</h1>
        <p>Five steps, in order. Each one has a checklist you can use on your own project, with or without me.</p>
        <Drawing label="Side, top and front drawings of the car" stage={4} views="three" />
      </section>
      <Checklist />
      <section className="ask wrap">
        <h2>Ready to draw yours?</h2>
        <p>Answer six questions and you will have a brief you can send to me or to anyone else.</p>
        <Link className="btn" href="/commission">Start a brief</Link>
      </section>
    </main>
  );
}

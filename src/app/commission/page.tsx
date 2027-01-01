import Brief from "../../components/brief";
import { email } from "../../components/footer";
import LeadCapture from "../../components/lead-capture";
import { CopyEmail } from "../../components/portfolio-actions";
import Studio from "../../components/studio";
import { meta } from "../../lib/meta";

export const metadata = meta("Commission | Yash Raj Sharma", "Answer six questions and leave with a clear brief. Send it to Yash, or keep it and use it anywhere.", "/commission", "commission");

const after = [["You send the brief", "Short is fine. Gaps are marked, and we fill them together."], ["A plan comes back", "Within two days: what gets built, in what order, and what it would cost."], ["You decide", "If I am not the right person for it, I will say so. The brief is still yours."]];

export default function Commission() {
  return (
    <main data-room="commission" id="main">
      <section className="lead">
        <Studio label="The car seen from the front with its headlamps on" look={{ stage: 4, paint: "#8d918f", ground: "#101a17", wall: "#36504a", turn: -0.16, lift: 0.05, far: 7.4, x: 0.27, y: 0.05 }} poster="/stills/commission.webp" tall={{ x: 0, y: 0.17, far: 5.4 }} />
        <div className="beat hero">
          <h1>Tell me what you need built.</h1>
          <p>Six questions. You leave with a clear brief, whether or not you send it to me.</p>
          <div className="acts"><a className="btn" href="#brief">Start writing</a><CopyEmail email={email} /></div>
        </div>
      </section>
      <Brief />
      <section aria-labelledby="after" className="look wrap">
        <h2 id="after">What happens next</h2>
        <ol>{after.map(([head, text]) => <li key={head}><h3>{head}</h3><p>{text}</p></li>)}</ol>
      </section>
      <LeadCapture />
    </main>
  );
}

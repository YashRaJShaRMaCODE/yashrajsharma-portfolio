import Showroom from "../../components/showroom";
import { meta } from "../../lib/meta";

export const metadata = meta("Work | Yash Raj Sharma", "Six finished products by Yash Raj Sharma, each with its own body and paint. All of them open in your browser.", "/work", "work");

export default function Work() {
  return <main data-room="work" id="main"><Showroom /></main>;
}

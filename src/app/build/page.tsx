import Workshop from "../../components/workshop";
import { readBuild } from "../../lib/build-link.mjs";
import { meta } from "../../lib/meta";

export const metadata = meta("Build a car | Yash Raj Sharma", "Pull the nose, drop the roof, choose the paint, give it a name and send it to a friend.", "/build", "build");

export default async function Build({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const b = readBuild(await searchParams);
  return <main data-room="build" id="main"><Workshop from={b} key={JSON.stringify(b)} /></main>;
}

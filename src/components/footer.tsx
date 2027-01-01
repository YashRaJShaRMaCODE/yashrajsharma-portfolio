import Link from "next/link";

export const email = "yashrajsharma786jmd@gmail.com";

export default function Footer() {
  return (
    <footer className="foot">
      <p>© {new Date().getFullYear()} Yash Raj Sharma</p>
      <ul>
        <li><a href="https://github.com/YashRaJShaRMaCODE" rel="noreferrer" target="_blank">GitHub</a></li>
        <li><a href="https://www.linkedin.com/in/yash-raj-sharma-4627bb212" rel="noreferrer" target="_blank">LinkedIn</a></li>
        <li><a download href="/Yash_Raj_Sharma_Resume.pdf">Résumé</a></li>
        <li><Link href="/commission">Start a brief</Link></li>
      </ul>
    </footer>
  );
}

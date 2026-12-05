import type { Metadata } from "next";

export const metadata: Metadata = { title: "Security" };

export default function SecurityPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">Security</p>
      <h1>Passwords stay hashed. Sessions stay on this site.</h1>
      <p>Passwords are stored with bcrypt. The session is a signed JWT in an HTTP-only cookie named fm_session. The cookie is marked secure when the app runs in production.</p>
      <p>Each role holds a set of permissions. The desk checks the permission on the server before a write. Hiding a button is not the control.</p>
      <p>Staff cannot edit role permissions and cannot delete users. The admin role cannot be saved without admin access, role editing, and user deletion, so the desk cannot lock every administrator out in one save.</p>
      <p>Contact messages, stall notices, and audit rows are written locally. Firstmile has no outbound email path.</p>
    </article>
  );
}

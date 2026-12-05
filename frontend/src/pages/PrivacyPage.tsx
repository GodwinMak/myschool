// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { VeComponent, d_, u_ } from "./LandingPage";

export const P_Component = () => {
  const a = {
    name: "",
    school_name: "",
    role: "",
    phone: "",
    email: "",
    region: "",
    student_count: "",
    message: "",
    website: ""
  };
  const [n, r] = React.useState(a);
  const [o, c] = React.useState("idle");
  const [m, h] = React.useState("");
  const x = b => j => r({
    ...n,
    [b]: j.target.value
  });
  const p = async b => {
    if (b.preventDefault(), h(""), !n.name.trim() || !n.school_name.trim() || !n.phone.trim() || !n.email.trim()) {
      h("Please fill in your name, school, phone and email.");
      return;
    }
    c("sending");
    try {
      await axios.post(`${d_}/api/public/demo-requests`, n);
      c("done");
    } catch (j) {
      c("idle");
      h(j.response?.data?.message || "Could not send your request. Please check your connection and try again.");
    }
  };
  if (o === "done") {
    return <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center"><span className="material-symbols-outlined text-[44px] text-emerald-600">check_circle</span><h3 className="mt-2 text-xl font-semibold text-slate-900">{"Thank you, "}{n.name.split(" ")[0]}!</h3><p className="mt-2 text-sm text-slate-600">We received your request and will call you within one working day.</p></div>;
  }
  const g = "mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  const y = "text-sm font-medium text-slate-700";
  return <form onSubmit={p} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8" noValidate={true}><div className="grid gap-5 sm:grid-cols-2"><div><label className={y} htmlFor="d-name">Your name *</label><input id="d-name" className={g} value={n.name} onChange={x("name")} autoComplete="name" maxLength={120} /></div><div><label className={y} htmlFor="d-role">Your role</label><VeComponent id="d-role" className={g} value={n.role} onChange={x("role")}><option value="">Select…</option>{["Head teacher", "Academic master/mistress", "School owner", "Bursar / accountant", "Teacher", "Other"].map(b => <option key={b}>{b}</option>)}</VeComponent></div></div><div><label className={y} htmlFor="d-school">School name *</label><input id="d-school" className={g} value={n.school_name} onChange={x("school_name")} maxLength={160} /></div><div className="grid gap-5 sm:grid-cols-2"><div><label className={y} htmlFor="d-phone">Phone *</label><input id="d-phone" className={g} type="tel" placeholder="+255 7xx xxx xxx" value={n.phone} onChange={x("phone")} autoComplete="tel" maxLength={32} /></div><div><label className={y} htmlFor="d-email">Email *</label><input id="d-email" className={g} type="email" value={n.email} onChange={x("email")} autoComplete="email" maxLength={160} /></div></div><div className="grid gap-5 sm:grid-cols-2"><div><label className={y} htmlFor="d-region">Region</label><VeComponent id="d-region" className={g} value={n.region} onChange={x("region")}><option value="">Select…</option>{u_.map(b => <option key={b}>{b}</option>)}</VeComponent></div><div><label className={y} htmlFor="d-count">Number of students</label><VeComponent id="d-count" className={g} value={n.student_count} onChange={x("student_count")}><option value="">Select…</option>{["Under 200", "200–500", "500–1,000", "Over 1,000"].map(b => <option key={b}>{b}</option>)}</VeComponent></div></div><div><label className={y} htmlFor="d-msg">Anything we should know? (optional)</label><textarea id="d-msg" rows={3} className={g} value={n.message} onChange={x("message")} maxLength={1e3} /></div><div aria-hidden={true} className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={n.website} onChange={x("website")} /></label></div>{m && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{m}</div>}<button type="submit" disabled={o === "sending"} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-700 disabled:opacity-60">{o === "sending" ? "Sending…" : "Request my demo"}</button><p className="text-center text-xs text-slate-500">We only use your details to contact you about MYSCHOOL.</p></form>;
};

export const g_ = "10 November 2026";

export const io = "info@myschool.co.tz";

export const $s = ({
  children
}) => <h2 className="mt-10 mb-3 text-xl font-bold text-slate-900">{children}</h2>;

export const KsComponent = ({
  children
}) => <p className="mb-3 leading-relaxed text-slate-700">{children}</p>;

export const OoComponent = ({
  items
}) => <ul className="mb-3 list-disc space-y-1.5 pl-6 text-slate-700 leading-relaxed">{items.map((n, r) => <li key={r}>{n}</li>)}</ul>;

export const PrivacyPage = () => {
  React.useEffect(() => {
    document.title = "Privacy Policy | MYSCHOOL";
  }, []);
  return <div className="min-h-screen bg-white"><header className="border-b border-slate-100"><div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4"><Link to="/" className="flex items-center gap-2"><img src="/favicon.svg" alt="" className="h-7 w-7 rounded-md" /><span className="font-bold text-slate-900">MYSCHOOL</span></Link><Link to="/login" className="text-sm font-medium text-primary">Log in</Link></div></header><main className="mx-auto max-w-3xl px-5 py-10"><h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1><p className="mt-2 mb-8 text-sm text-slate-500">{"MYSCHOOL web and mobile app · Last updated "}{g_}</p><KsComponent>MYSCHOOL is a school management system for schools in Tanzania. Schools use it to keep student records, attendance, results, fees, events and messages, and to talk to parents and teachers. This policy explains what information the MYSCHOOL website and mobile app (together, the “service”) handle, why, and the choices you have.</KsComponent><$s>1. Who is responsible for your information</$s><KsComponent>Your school decides what information about its students, parents and staff goes into MYSCHOOL, and why. The school is the owner of that information. MYSCHOOL provides the system and processes the information on the school’s behalf. For the account and technical information described below that we need to run the service, MYSCHOOL is responsible.</KsComponent><$s>2. Information we handle</$s><OoComponent items={[<><b>Account details:</b>{" your name, email address, phone number, role (administrator, teacher or parent) and a password, which is stored in protected form and never shown to anyone."}</>, <><b>School records entered by the school:</b>{" student names and class, parent or guardian links, attendance, subjects, exam marks and results, fee amounts and payments, and the school calendar and events."}</>, <><b>Messages and files:</b>{" chat messages, announcements, and any photos, videos or documents that users send in chat. The app only reads the specific photo, video or file you choose to attach."}</>, <><b>Notifications:</b>{" a device notification token, so we can send you alerts such as new messages, announcements and event reminders."}</>, <><b>Technical information:</b>{" app version, device type, IP address and basic request logs, used to keep the service secure and working."}</>, <><b>Demo requests:</b>{" when a school asks for a demo on our website we receive the name, school, phone, email and message the visitor enters."}</>]} /><KsComponent>The app does not collect your location, contacts, microphone recordings or advertising identifiers, and it does not use your camera on its own. It does not contain advertising or third-party analytics trackers.</KsComponent><$s>3. How we use information</$s><OoComponent items={["To sign you in and show you only what your role and school allow.", "To run the features of the service: records, attendance, results, fees, calendar, chat and announcements.", "To send notifications and emails about your account, messages, announcements, events, and demo access.", "To keep the service secure, prevent misuse, and fix problems.", "To reply to requests and give support."]} /><KsComponent>We do not sell personal information, and we do not use it for advertising.</KsComponent><$s>4. Who we share information with</$s><KsComponent>Information in a school’s account is visible only to people at that school, according to their role and the permissions the school gives them. Each school’s data is kept separate from other schools. We share information outside the school only with service providers that help us run MYSCHOOL, and only as needed:</KsComponent><OoComponent items={[<><b>Hosting and email providers</b>{" that store the data and deliver our emails."}</>, <><b>Expo, Google (Firebase Cloud Messaging) and Apple (Apple Push Notification service)</b>, which deliver push notifications and app updates to your phone. They receive your device token and the notification text.</>, <>Authorities, only where the law requires it.</>]} /><$s>5. Security</$s><KsComponent>Connections to the service use HTTPS. Passwords are stored in protected form, access is limited by role, and each school’s data is separated from other schools. No system is perfectly secure, so please keep your password private and sign out on shared devices.</KsComponent><$s>6. How long we keep information</$s><KsComponent>We keep information for as long as the school’s account is active, or as the school asks us to. When a school ends its use of MYSCHOOL, or asks us to delete its data, we delete it from the live system within a reasonable time, and from backups as they expire.</KsComponent><$s>7. Children</$s><KsComponent>Student records are entered by schools and are about pupils who are often under 18. Students do not create accounts or use the service on their own: accounts are issued by the school to staff and to parents or guardians. If you believe a child has been given an account in error, contact us and we will remove it.</KsComponent><$s>8. Your choices and rights</$s><OoComponent items={["You can view and update your name and phone number in the app under My profile, and change your password at any time.", "You can turn off notifications in your phone settings.", "You can ask to see, correct or delete your information. Because the school owns school records, please first ask your school, or write to us and we will pass the request on and help.", <><b>To delete your account and data:</b>{" follow the steps on "}<a className="text-primary underline" href="/delete-account">our deletion page</a>{", or email us at "}<a className="text-primary underline" href={`mailto:${io}?subject=Delete%20my%20MYSCHOOL%20account`}>{io}</a>{" from the email address on your account, or ask your school administrator. We will confirm the request and act on it, except for information we must keep by law."}</>]} /><KsComponent>We handle personal information in line with the Personal Data Protection Act of Tanzania.</KsComponent><$s>9. Changes to this policy</$s><KsComponent>If we change this policy we will update the date at the top. If the change is significant we will also tell schools through the service or by email.</KsComponent><$s>10. Contact us</$s><KsComponent>{"Questions or requests about privacy: "}<a className="text-primary underline" href={`mailto:${io}`}>{io}</a></KsComponent></main><footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">{"© "}{new Date().getFullYear()}{" MYSCHOOL"}</footer></div>;
};

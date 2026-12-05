// @ts-nocheck
import * as React from "react";
import { Link } from "react-router-dom";

export const mr = "info@myschool.co.tz";

export const y0 = encodeURIComponent("Delete my MYSCHOOL account and data");

export const v0 = encodeURIComponent(`Please delete my MYSCHOOL account and data.

My full name:
My school:
My role (administrator / teacher / parent):
Phone number on my account:
`);

export const HrComponent = ({
  children
}) => <h2 className="mt-9 mb-3 text-xl font-bold text-slate-900">{children}</h2>;

export const J0Component = ({
  items
}) => <ul className="mb-3 list-disc space-y-1.5 pl-6 text-slate-700 leading-relaxed">{items.map((n, r) => <li key={r}>{n}</li>)}</ul>;

export const DeleteAccountPage = () => {
  React.useEffect(() => {
    document.title = "Delete your account and data | MYSCHOOL";
  }, []);
  return <div className="min-h-screen bg-white"><header className="border-b border-slate-100"><div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4"><Link to="/" className="flex items-center gap-2"><img src="/favicon.svg" alt="" className="h-7 w-7 rounded-md" /><span className="font-bold text-slate-900">MYSCHOOL</span></Link><Link to="/privacy" className="text-sm font-medium text-primary">Privacy policy</Link></div></header><main className="mx-auto max-w-3xl px-5 py-10"><h1 className="text-3xl font-bold text-slate-900">Delete your MYSCHOOL account and data</h1><p className="mt-3 mb-6 leading-relaxed text-slate-700">{"This page explains how to ask for your account and personal data in the "}<b>MYSCHOOL</b>{" app (Android, iPhone and web) to be deleted."}</p><HrComponent>How to request deletion</HrComponent><ol className="mb-4 list-decimal space-y-2 pl-6 leading-relaxed text-slate-700"><li>{"Send an email to "}<a className="text-primary underline" href={`mailto:${mr}?subject=${y0}&body=${v0}`}>{mr}</a>{" with the subject “Delete my MYSCHOOL account and data”."}</li><li>Write from the email address that is on your MYSCHOOL account, and include your full name, your school and your role (administrator, teacher or parent).</li><li>{"We reply to confirm it is you, and then delete the data within "}<b>30 days</b>. We email you when it is done.</li></ol><p className="mb-3 leading-relaxed text-slate-700">You can also ask your school administrator to remove your account in MYSCHOOL. If your school wants all of its data deleted, the school administrator can make the request to the same address.</p><a href={`mailto:${mr}?subject=${y0}&body=${v0}`} className="mt-2 inline-block rounded-lg bg-primary px-5 py-3 font-semibold text-white">Email a deletion request</a><HrComponent>What we delete</HrComponent><J0Component items={["Your account: name, email address, phone number, role and password.", "Your device notification tokens, so you no longer receive notifications.", "Your messages, and the photos, videos and documents you sent in chat.", "Your notifications and your read history."]} /><HrComponent>What we may keep</HrComponent><J0Component items={[<>School records that belong to the school and that you appear in, for example attendance, exam results and fee payment records of a student. These stay with the school, which decides how long to keep them. A parent’s deletion does not delete a student’s school record.</>, "Information we must keep because the law requires it, for example financial records.", "Security and backup copies, which are removed automatically within 90 days."]} /><HrComponent>Deleting only some of your data</HrComponent><p className="mb-3 leading-relaxed text-slate-700">You can delete your own chat messages inside the app (“Delete for me” or “Delete for everyone”) and update your name and phone number under My profile, without deleting your account.</p><HrComponent>Questions</HrComponent><p className="leading-relaxed text-slate-700">{"Write to "}<a className="text-primary underline" href={`mailto:${mr}`}>{mr}</a>{". See also our "}<Link to="/privacy" className="text-primary underline">Privacy Policy</Link>.</p></main><footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">{"© "}{new Date().getFullYear()}{" MYSCHOOL"}</footer></div>;
};

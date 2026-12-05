// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const sk = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const FinishPage = () => {
  const a = useNavigate();
  const [n, r] = React.useState(null);
  const [o, c] = React.useState(false);
  React.useEffect(() => {
    try {
      r(JSON.parse(localStorage.getItem("school") || "null"));
    } catch {
      r(null);
    }
  }, []);
  const m = async () => {
    c(true);
    try {
      const h = localStorage.getItem("token");
      await axios.post(`${sk}/api/school/complete-setup`, {}, {
        headers: {
          Authorization: h ? `Bearer ${h}` : ""
        }
      });
      const x = JSON.parse(localStorage.getItem("user") || "null");
      if (x?.school) {
        x.school.setup_completed = true;
        localStorage.setItem("user", JSON.stringify(x));
      }
      localStorage.removeItem("school");
      localStorage.removeItem("configProgress");
      a("/admin-dashboard", {
        replace: true
      });
    } catch (h) {
      toast.error(h.response?.data?.message || "Could not finish the setup. Try again.");
    } finally {
      c(false);
    }
  };
  return <div className="p-6 sm:p-8"><div className="mx-auto max-w-xl py-10 text-center"><span className="material-symbols-outlined text-[56px] text-emerald-600">task_alt</span><h3 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">Your school is ready</h3><p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{n?.school_name ? `${n.school_name} is set up.` : "Setup is complete."}{" Next you can add teachers, students and parents from the dashboard. You can change any of these settings later."}</p><button onClick={m} disabled={o} className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary/20 hover:bg-primary/90 disabled:opacity-60">{o ? "Finishing…" : "Go to dashboard"}<span className="material-symbols-outlined text-[18px]">arrow_forward</span></button></div></div>;
};

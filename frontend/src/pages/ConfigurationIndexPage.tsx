// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import { VeComponent } from "./LandingPage";

export const qb = [{
  name: "Arusha",
  districts: [{
    name: "Arumeru Magharibi"
  }, {
    name: "Arumeru Mashariki"
  }, {
    name: "Arusha Mjini "
  }, {
    name: "Karatu"
  }, {
    name: "Longido"
  }, {
    name: "Monduli"
  }]
}, {
  name: "Dar es Salaam",
  districts: [{
    name: "Kinondoni"
  }, {
    name: "Temeke"
  }, {
    name: "Ilala"
  }, {
    name: "Ubungo"
  }, {
    name: "Kigamboni"
  }]
}, {
  name: "Dodoma",
  districts: [{
    name: "Bahi"
  }, {
    name: "Chamwino"
  }, {
    name: "Chemba"
  }, {
    name: "Dodoma"
  }, {
    name: "Kondoa"
  }, {
    name: "Kongwa"
  }, {
    name: "Mpwapwa"
  }]
}, {
  name: "Iringa",
  districts: [{
    name: "Bahi"
  }, {
    name: "Chamwino"
  }, {
    name: "Chemba"
  }, {
    name: "Dodoma Mjini"
  }, {
    name: "Dodoma Vijijini"
  }, {
    name: "Kondoa"
  }, {
    name: "Kongwa"
  }, {
    name: "Mpwapwa"
  }]
}, {
  name: "Kagera",
  districts: [{
    name: "Biharamulo"
  }, {
    name: "Bukoba Mjini"
  }, {
    name: "Bukoba Vijijini"
  }, {
    name: "Karagwe"
  }, {
    name: "Missenyi"
  }, {
    name: "Muleba"
  }, {
    name: "Ngara"
  }, {
    name: "Kyerwa"
  }]
}, {
  name: "Kaskazini Pemba",
  districts: [{
    name: "Micheweni"
  }, {
    name: "Wete"
  }]
}, {
  name: "Kaskazini Unguja",
  districts: [{
    name: "Unguja Kaskazini A"
  }, {
    name: "Unguja Kaskazini B"
  }]
}, {
  name: "Kigoma",
  districts: [{
    name: "Kasulu"
  }, {
    name: "Kibondo"
  }, {
    name: "Kigoma Vijijini"
  }, {
    name: "Kigoma Mjini"
  }, {
    name: "Kigoma Ujiji"
  }, {
    name: "Buhigwe"
  }, {
    name: "Kakonko"
  }, {
    name: "Uvinza"
  }]
}, {
  name: "Kilimanjaro",
  districts: [{
    name: "Hai"
  }, {
    name: "Moshi Mjini"
  }, {
    name: "Moshi Vijijini"
  }, {
    name: "Mwanga"
  }, {
    name: "Rombo"
  }, {
    name: "Same"
  }, {
    name: "Siha"
  }]
}, {
  name: "Kusini Pemba",
  districts: [{
    name: "Chake Chake"
  }, {
    name: "Mkoani"
  }]
}, {
  name: "Kusini Unguja",
  districts: [{
    name: "Kati Unguja"
  }, {
    name: "Kusini Unguja"
  }]
}, {
  name: "Lindi",
  districts: [{
    name: "Kilwa"
  }, {
    name: "Lindi Mjini"
  }, {
    name: "Lindi Vijijini"
  }, {
    name: "Nachingwea"
  }, {
    name: "Ruangwa"
  }, {
    name: "Liwale"
  }]
}, {
  name: "Manyara",
  districts: [{
    name: "Babati"
  }, {
    name: "Babati Vijijini"
  }, {
    name: "Hanang"
  }, {
    name: "Kiteto"
  }, {
    name: "Mbulu"
  }, {
    name: "Simanjiro"
  }]
}, {
  name: "Mara",
  districts: [{
    name: "Bunda"
  }, {
    name: "Musoma Mjini"
  }, {
    name: "Musoma Vijijini"
  }, {
    name: "Rorya"
  }, {
    name: "Serengeti"
  }, {
    name: "Tarime"
  }]
}, {
  name: "Mbeya",
  districts: [{
    name: "Chunya"
  }, {
    name: "Ileje"
  }, {
    name: "Kyela"
  }, {
    name: "Mbarali"
  }, {
    name: "Mbeya Mjini"
  }, {
    name: "Mbeya Vijijini"
  }, {
    name: "Mbozi"
  }]
}, {
  name: "Mjini Magharibi",
  districts: [{
    name: "Magharibi Unguja"
  }, {
    name: "Mjini Unguja"
  }]
}, {
  name: "Morogoro",
  districts: [{
    name: "Gairo"
  }, {
    name: "Morogoro Mjini"
  }, {
    name: "Morogoro Vijijini"
  }, {
    name: "Kilombero"
  }, {
    name: "Kilosa"
  }, {
    name: "Mvomero"
  }, {
    name: "Malinyi"
  }, {
    name: "Ulanga"
  }]
}, {
  name: "Mtwara",
  districts: [{
    name: "Masasi"
  }, {
    name: "Masasi Mjini"
  }, {
    name: "Mtwara Mikindani"
  }, {
    name: "Mtwara Mjini"
  }, {
    name: "Mtwara Vijijini"
  }, {
    name: "Newala"
  }, {
    name: "Tandahimba"
  }]
}, {
  name: "Mwanza",
  districts: [{
    name: "Geita"
  }, {
    name: "Ilemela"
  }, {
    name: "Kwimba"
  }, {
    name: "Magu"
  }, {
    name: "Misungwi"
  }, {
    name: "Nyamagana"
  }, {
    name: "Sengerema"
  }, {
    name: "Ukerewe"
  }]
}, {
  name: "Pwani",
  districts: [{
    name: "Bagamoyo"
  }, {
    name: "Kibaha"
  }, {
    name: "Kibiti"
  }, {
    name: "Kisarawe"
  }, {
    name: "Mafia"
  }, {
    name: "Mkuranga"
  }, {
    name: "Rufiji"
  }]
}, {
  name: "Rukwa",
  districts: [{
    name: "Mpanda"
  }, {
    name: "Nkansi"
  }, {
    name: "Sumbawanga Mjini"
  }, {
    name: "Sumbawanga Vijijini"
  }, {
    name: "Kalambo"
  }]
}, {
  name: "Ruvuma",
  districts: [{
    name: "Mbinga"
  }, {
    name: "Namtumbo"
  }, {
    name: "Songea Mjini"
  }, {
    name: "Songea Vijijini"
  }, {
    name: "Tunduru"
  }, {
    name: "Nyasa"
  }]
}, {
  name: "Shinyanga",
  districts: [{
    name: "Bariadi"
  }, {
    name: "Shinyanga Mjini"
  }, {
    name: "Shinyanga Vijijini"
  }, {
    name: "Bukombe"
  }, {
    name: "Kahama Mjini"
  }, {
    name: "Kahama Vijijini"
  }, {
    name: "Kishapu"
  }, {
    name: "Maswa"
  }, {
    name: "Meatu"
  }]
}, {
  name: "Singida",
  districts: [{
    name: "Iramba"
  }, {
    name: "Manyoni"
  }, {
    name: "Singida Mjini"
  }, {
    name: "Singida Vijijini"
  }, {
    name: "Ikungi"
  }, {
    name: "Mkalama"
  }]
}, {
  name: "Tabora",
  districts: [{
    name: "Igunga"
  }, {
    name: "Tabora Mjini"
  }, {
    name: "Nzega"
  }, {
    name: "Sikonge"
  }, {
    name: "Urambo"
  }, {
    name: "Uyui"
  }, {
    name: "Kaliua"
  }]
}, {
  name: "Tanga",
  districts: [{
    name: "Handeni"
  }, {
    name: "Handeni Mjini"
  }, {
    name: "Handeni Vijijini"
  }, {
    name: "Korogwe"
  }, {
    name: "Lushoto"
  }, {
    name: "Mkinga"
  }, {
    name: "Muheza"
  }, {
    name: "Pangani"
  }, {
    name: "Tanga"
  }]
}];

export const V0 = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const Yb = a => {
  let n = a;
  if (typeof n == "string") {
    try {
      n = JSON.parse(n);
    } catch {
      n = n ? [n] : [];
    }
  }
  return Array.isArray(n) ? n : [];
};

export const Z2 = a => {
  const r = Yb(a).filter(o => o === "DAY" || o === "BOARDING");
  return r.length ? r : ["DAY"];
};

export const ConfigurationIndexPage = () => {
  const a = useNavigate();
  const n = JSON.parse(localStorage.getItem("school") || "null");
  const r = qb;
  const [o, c] = React.useState({
    school_name: n?.school_name || "",
    district: n?.district || "",
    country: n?.country || "",
    region: n?.region || "",
    reg_number: n?.reg_number || "",
    school_levels: Yb(n?.school_levels),
    residence_types: Z2(n?.residence_types)
  });
  const m = o.country === "Tanzania";
  const h = React.useMemo(() => r.map(N => N.name), [r]);
  const x = React.useMemo(() => r.find(N => N.name === o.region) || null, [o.region, r]);
  const p = React.useMemo(() => x?.districts.map(N => N.name) || [], [x]);
  const g = N => {
    c(w => {
      const _ = w.school_levels.includes(N);
      return {
        ...w,
        school_levels: _ ? w.school_levels.filter(T => T !== N) : [...w.school_levels, N]
      };
    });
  };
  const y = N => {
    c(w => {
      const T = w.residence_types.includes(N) ? w.residence_types.filter(k => k !== N) : [...w.residence_types, N];
      return {
        ...w,
        residence_types: T
      };
    });
  };
  const b = N => {
    c(w => ({
      ...w,
      country: N,
      region: N === "Tanzania" ? w.region : "",
      district: N === "Tanzania" ? w.district : ""
    }));
  };
  const j = N => {
    c(w => ({
      ...w,
      region: N,
      district: ""
    }));
  };
  const C = async N => {
    if (N.preventDefault(), !o.residence_types.length) {
      return toast.error("Choose day scholars, boarding scholars, or both");
    }
    try {
      const w = localStorage.getItem("token");
      const _ = !!n?.id;
      const k = await (_ ? axios.patch(`${V0}/api/school/${n.id}`, o, {
        headers: {
          Authorization: w ? `Bearer ${w}` : ""
        }
      }) : axios.post(`${V0}/api/school/create`, o, {
        headers: {
          Authorization: w ? `Bearer ${w}` : ""
        }
      }));
      localStorage.setItem("school", JSON.stringify(k.data.school));
      const O = JSON.parse(localStorage.getItem("configProgress") || "{}");
      localStorage.setItem("configProgress", JSON.stringify({
        ...O,
        school: true
      }));
      toast.success(_ ? "School profile updated successfully!" : "School profile saved successfully!", {
        onClose: () => a("/configuration/class-fees")
      });
    } catch (w) {
      console.log(w.response.data);
      toast.error(w.response?.data?.message || "Could not save the school");
    }
  };
  return <><div className="tab-content active p-6 sm:p-8" id="tab1"><div className="border-b border-gray-200 dark:border-gray-700 pb-5 mb-6 flex justify-between items-center"><div><h3 className="text-lg leading-6 font-semibold text-gray-900 dark:text-white">School Profile</h3><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Basic information about your educational institution.</p></div><span className="material-symbols-outlined text-gray-300 text-4xl">storefront</span></div><form className="space-y-6" onSubmit={C}><div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6"><div className="sm:col-span-4"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="school_name">School Name</label><div className="mt-1 relative rounded-md shadow-sm"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-gray-400 text-lg">school</span></div><input className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" id="school_name" name="school_name" value={o.school_name} onChange={N => c({
                ...o,
                school_name: N.target.value
              })} placeholder="e.g. Saint Mary's High School" type="text" /></div></div><div className="sm:col-span-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="reg_number">Reg. Number</label><div className="mt-1 relative rounded-md shadow-sm"><input className="focus:ring-primary focus:border-primary block w-full pl-2 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" id="reg_number" name="reg_number" value={o.reg_number} onChange={N => c({
                ...o,
                reg_number: N.target.value
              })} placeholder="e.g. MOE/2024/001" type="text" /></div></div><div className="sm:col-span-3"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="country">Country</label><VeComponent className="mt-1 block w-full py-2.5 px-3 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" id="country" name="country" value={o.country} onChange={N => b(N.target.value)}><option>Select Country</option><option>Tanzania</option><option>Kenya</option><option>Uganda</option><option>Rwanda</option></VeComponent></div><div className="sm:col-span-3"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="region">Region</label><div className="mt-1 relative rounded-md shadow-sm"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-gray-400 text-lg">location_on</span></div>{m ? <><input className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 bg-gray-100 dark:text-white rounded-lg py-2.5" id="region" name="region" value={o.region} placeholder="Search region" list="tanzania-regions" onChange={N => j(N.target.value)} type="text" /><datalist id="tanzania-regions">{h.map(N => <option value={N} key={N} />)}</datalist></> : <input className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 bg-gray-100 dark:text-white rounded-lg py-2.5" id="region" name="region" value={o.region} placeholder="Region Name" onChange={N => c({
                ...o,
                region: N.target.value
              })} type="text" />}</div></div><div className="sm:col-span-3"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="district">District</label><div className="mt-1 relative rounded-md shadow-sm"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-gray-400 text-lg">location_on</span></div>{m ? <VeComponent className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 bg-gray-100 dark:text-white rounded-lg py-2.5" id="district" name="district" value={o.district} onChange={N => c({
                ...o,
                district: N.target.value
              })}><option value="">Select District</option>{p.map(N => <option value={N} key={N}>{N}</option>)}</VeComponent> : <input className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800  bg-gray-100 dark:text-white rounded-lg py-2.5" id="district" name="district" value={o.district} placeholder="District Name" onChange={N => c({
                ...o,
                district: N.target.value
              })} type="text" />}</div></div><div className="sm:col-span-6 pt-4"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">School Levels Offered</label><div className="flex flex-wrap gap-3"><label className="cursor-pointer"><input className="peer sr-only" name="levels" type="checkbox" checked={o.school_levels.includes("PRIMARY")} onChange={() => g("PRIMARY")} /><div className="px-4 py-2 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center gap-2 select-none hover:bg-gray-50 dark:hover:bg-gray-700"><span>Primary</span><span className="material-icons text-sm hidden peer-checked:block">check</span></div></label><label className="cursor-pointer"><input className="peer sr-only" name="levels" type="checkbox" checked={o.school_levels.includes("O-Level")} onChange={() => g("O-Level")} /><div className="px-4 py-2 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center gap-2 select-none hover:bg-gray-50 dark:hover:bg-gray-700"><span>O-Level</span><span className="material-icons text-sm hidden peer-checked:block">check</span></div></label><label className="cursor-pointer"><input className="peer sr-only" name="levels" type="checkbox" checked={o.school_levels.includes("A-Level")} onChange={() => g("A-Level")} /><div className="px-4 py-2 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center gap-2 select-none hover:bg-gray-50 dark:hover:bg-gray-700"><span>A-Level</span><span className="material-icons text-sm hidden peer-checked:block">check</span></div></label></div><p className="mt-2 text-xs text-gray-500">Select all that apply to your institution.</p></div><div className="sm:col-span-6 pt-2"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Students Offered</label><div className="flex flex-wrap gap-3">{[["DAY", "Day scholars"], ["BOARDING", "Boarding scholars"]].map(([N, w]) => <label className="cursor-pointer" key={N}><input className="peer sr-only" type="checkbox" checked={o.residence_types.includes(N)} onChange={() => y(N)} /><div className="px-4 py-2 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary text-sm font-medium transition-all">{w}</div></label>)}</div><p className="mt-2 text-xs text-gray-500">Pick one or both. If you pick both, every student is marked as day or boarding, and boarders pay the boarding fees.</p></div></div><div className="pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end"><button className="ml-3 inline-flex justify-center py-2.5 px-6 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors" type="submit">{n?.id ? "Update & Continue" : "Save & Continue"}</button></div></form></div><ToastContainer position="top-right" autoClose={5e3} hideProgressBar={true} newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} theme="colored" /></>;
};

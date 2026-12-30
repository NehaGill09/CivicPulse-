"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, CheckCircle2, ChevronDown, CircleAlert, Clock3, MapPin, Plus, Search, ShieldCheck, Sparkles, Trash2, Construction, Lightbulb, Waves } from "lucide-react";

type Issue = { id: number; title: string; description: string; category: string; location: string; status: string; priority: string; latitude?: number | null; longitude?: number | null; photo_url?: string | null; created_at?: string };
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const samples: Issue[] = [
  { id: 1, title: "Pothole near the school crossing", description: "A deep pothole is making it difficult for pedestrians and cyclists to cross safely.", category: "Roads", location: "Main Street · Block 4", status: "In Progress", priority: "High" },
  { id: 2, title: "Streetlight not working", description: "The streetlight on the corner has been out for several nights.", category: "Lighting", location: "Garden Avenue", status: "Verified", priority: "Medium" },
  { id: 3, title: "Overflowing public bin", description: "Waste has been piling up around the public bin.", category: "Waste", location: "Community Park", status: "Reported", priority: "Low" },
  { id: 4, title: "Water collecting after rainfall", description: "Drainage seems blocked and water is pooling on the sidewalk.", category: "Drainage", location: "Market Road", status: "Resolved", priority: "Medium" }
];
const categories = ["Roads", "Lighting", "Waste", "Drainage", "Water", "Other"];
const statusStyle: Record<string, string> = { "Reported": "bg-amber-50 text-amber-800", "Verified": "bg-sky-50 text-sky-800", "In Progress": "bg-violet-50 text-violet-800", "Resolved": "bg-emerald-50 text-emerald-800" };
const categoryIcon: Record<string, typeof Construction> = { Roads: Construction, Lighting: Lightbulb, Waste: Trash2, Drainage: Waves, Water: Waves, Other: CircleAlert };

export default function Home() {
  const [issues, setIssues] = useState<Issue[]>(samples);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", description: "", category: "Roads", location: "", latitude: "", longitude: "" });
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(API + "/issues").then(r => { if (!r.ok) throw new Error("API unavailable"); return r.json(); })
      .then(data => setIssues(Array.isArray(data) && data.length ? data : samples))
      .catch(() => setNotice("Showing sample reports — start the API to load live data."))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => issues.filter(i => (filter === "All" || i.status === filter) && (i.title + " " + i.description + " " + i.location).toLowerCase().includes(query.toLowerCase())), [issues, filter, query]);
  const counts = { total: issues.length, active: issues.filter(i => i.status !== "Resolved").length, resolved: issues.filter(i => i.status === "Resolved").length };

  async function updateIssueStatus(issueId: number, status: string) {
    try {
      const response = await fetch(API + "/issues/" + issueId + "/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Status update failed");
      const updated: Issue = await response.json();
      setIssues(previous => previous.map(issue => issue.id === issueId ? updated : issue));
      setNotice("Report status updated.");
    } catch {
      setNotice("Could not update status. Make sure the API is running.");
    }
  }

  async function submitIssue(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      location: form.location,
      priority: "Medium",
      latitude: form.latitude ? Number(form.latitude) : null,
      longitude: form.longitude ? Number(form.longitude) : null,
    };
    try {
      const res = await fetch(API + "/issues", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error("Could not save report");
      let created: Issue = await res.json();
      if (photo) {
        const body = new FormData();
        body.append("photo", photo);
        const uploaded = await fetch(API + "/issues/" + created.id + "/photo", { method: "POST", body });
        if (!uploaded.ok) throw new Error("Report saved, but photo upload failed");
        created = await uploaded.json();
      }
      setIssues(prev => [created, ...prev]);
      setNotice("Your report has been submitted.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message + ". Check the API connection and try again." : "Could not submit report.");
    } finally {
      setSubmitting(false);
    }
    setForm({ title: "", description: "", category: "Roads", location: "", latitude: "", longitude: "" });
    setPhoto(null);
    setShowForm(false);
  }

  return <main className="min-h-screen">
    <header className="border-b border-[#e5ebe7] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#" className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#176b50] text-white"><Activity size={20}/></span><span className="text-lg font-bold tracking-tight">Civic<span className="text-[#16835e]">Pulse</span></span></a>
        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-500 sm:flex"><a href="#reports" className="hover:text-[#176b50]">Explore reports</a><a href="#how" className="hover:text-[#176b50]">How it works</a></nav>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-xl bg-[#176b50] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#10583f]"><Plus size={17}/> Report an issue</button>
      </div>
    </header>

    <section className="relative overflow-hidden bg-[#103d30] text-white">
      <div className="absolute -right-24 -top-36 h-96 w-96 rounded-full border border-white/10"/><div className="absolute -right-8 -top-20 h-72 w-72 rounded-full border border-white/10"/>
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.2fr_.8fr] md:items-center md:py-20">
        <div className="relative"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-100"><Sparkles size={14}/> Your voice. Your neighborhood.</div><h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">Small reports.<br/><span className="text-[#8fe0b8]">Meaningful change.</span></h1><p className="mt-5 max-w-lg text-base leading-7 text-emerald-50/75">Spot something that needs fixing? Report it, follow its progress, and help make your community a better place to live.</p><button onClick={() => setShowForm(true)} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#a7edc5] px-5 py-3 font-semibold text-[#103d30] hover:bg-white">Make a report <ArrowUpRight size={18}/></button></div>
        <div className="relative rounded-3xl border border-white/15 bg-white/[0.08] p-5 shadow-2xl backdrop-blur"><div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold">Community snapshot</p><p className="mt-1 text-xs text-emerald-100/60">A little progress adds up</p></div><span className="rounded-lg bg-emerald-300/15 p-2 text-emerald-200"><Activity size={18}/></span></div><div className="grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white/10 p-4"><p className="text-3xl font-bold">{counts.total.toString().padStart(2,"0")}</p><p className="mt-1 text-xs text-emerald-100/65">Community reports</p></div><div className="rounded-2xl bg-white/10 p-4"><p className="text-3xl font-bold">{counts.resolved.toString().padStart(2,"0")}</p><p className="mt-1 text-xs text-emerald-100/65">Issues resolved</p></div></div><div className="mt-3 rounded-2xl bg-[#a7edc5] p-4 text-[#103d30]"><div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck size={17}/> Every report moves us forward</div><p className="mt-1 text-xs text-[#315e4a]">Track updates from first report to resolution.</p></div></div>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-6 py-10">
      <div className="grid gap-4 sm:grid-cols-3"><Stat icon={<CircleAlert size={19}/>} label="Total reports" value={counts.total} detail="Shared by the community"/><Stat icon={<Clock3 size={19}/>} label="Needs attention" value={counts.active} detail="Open or being worked on"/><Stat icon={<CheckCircle2 size={19}/>} label="Resolved" value={counts.resolved} detail="Making a visible difference"/></div>
    </section>

    <section id="reports" className="mx-auto max-w-6xl px-6 pb-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#16835e]">Community activity</p><h2 className="mt-2 text-2xl font-bold tracking-tight">Latest reports</h2><p className="mt-1 text-sm text-slate-500">See what your neighbors are reporting.</p></div><button onClick={() => setShowForm(true)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#cddbd2] bg-white px-4 py-2.5 text-sm font-semibold text-[#176b50] hover:bg-emerald-50"><Plus size={16}/> New report</button></div>
      <div className="mt-6 flex flex-col gap-3 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3.5 top-3 text-slate-400" size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search reports or locations..." className="w-full rounded-xl border border-[#e0e8e2] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#399c73]"/></div><div className="relative"><select value={filter} onChange={e=>setFilter(e.target.value)} className="w-full appearance-none rounded-xl border border-[#e0e8e2] bg-white py-3 pl-4 pr-10 text-sm text-slate-600 outline-none md:w-48"><option>All</option><option>Reported</option><option>Verified</option><option>In Progress</option><option>Resolved</option></select><ChevronDown className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={15}/></div></div>
      {notice && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      <div className="mt-5 grid gap-4 md:grid-cols-2">{visible.map(issue=><IssueCard key={issue.id} issue={issue} onStatusChange={updateIssueStatus}/>)}{!visible.length && <div className="col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No reports match your search yet.</div>}</div>
      {loading && <p className="mt-4 text-center text-xs text-slate-400">Connecting to CivicPulse API…</p>}
    </section>

    <section id="how" className="border-t border-[#e5ebe7] bg-white"><div className="mx-auto max-w-6xl px-6 py-12"><div className="text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#16835e]">Simple by design</p><h2 className="mt-2 text-2xl font-bold">From noticing to improving</h2></div><div className="mt-8 grid gap-5 md:grid-cols-3"><Step n="01" title="Spot an issue" body="Notice a problem in a public space that could use attention."/><Step n="02" title="Share the details" body="Add a clear description, category, and location so it can be understood."/><Step n="03" title="Follow progress" body="Check the report status as the community works toward a solution."/></div></div></section>
    <footer className="bg-[#103d30] px-6 py-7 text-center text-xs text-emerald-100/60">© {new Date().getFullYear()} CivicPulse. Better neighborhoods start together.</footer>

    {showForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09271e]/60 p-4" onClick={()=>setShowForm(false)}><form onSubmit={submitIssue} onClick={e=>e.stopPropagation()} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-[#16835e]">Make a difference</p><h2 className="mt-1 text-2xl font-bold">Report an issue</h2><p className="mt-1 text-sm text-slate-500">Tell us what needs attention in your area.</p></div><button type="button" onClick={()=>setShowForm(false)} className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100">✕</button></div><div className="mt-5 space-y-4"><Field label="Issue title"><input required maxLength={120} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Broken streetlight on Oak Road" className="field"/></Field><Field label="Category"><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="field">{categories.map(c=><option key={c}>{c}</option>)}</select></Field><Field label="Location"><input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Street, landmark, or public place" className="field"/></Field><Field label="Latitude (optional)"><input type="number" step="any" min="-90" max="90" value={form.latitude} onChange={e=>setForm({...form,latitude:e.target.value})} placeholder="e.g. 24.8607" className="field"/></Field><Field label="Longitude (optional)"><input type="number" step="any" min="-180" max="180" value={form.longitude} onChange={e=>setForm({...form,longitude:e.target.value})} placeholder="e.g. 67.0011" className="field"/></Field><Field label="Photo (JPG, PNG or WebP · max 5 MB)"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0] || null)} className="field"/></Field><Field label="Description"><textarea required rows={3} maxLength={1200} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe what you noticed..." className="field resize-none"/></Field></div><button type="submit" disabled={submitting} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b50] py-3 font-semibold text-white hover:bg-[#10583f] disabled:opacity-60">{submitting ? "Submitting…" : "Submit report"} <ArrowUpRight size={17}/></button><p className="mt-3 text-center text-[11px] text-slate-400">Please report public-space issues only. Do not include private personal details.</p></form></div>}
    <style jsx global>{`.field{width:100%;margin-top:7px;border:1px solid #dce6df;border-radius:11px;padding:11px 12px;font-size:14px;outline:none;background:white}.field:focus{border-color:#399c73;box-shadow:0 0 0 3px #399c7318} `}</style>
  </main>;
}

function Stat({icon,label,value,detail}:{icon:React.ReactNode;label:string;value:number;detail:string}) { return <div className="rounded-2xl border border-[#e4ebe6] bg-white p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{label}</span><span className="rounded-xl bg-emerald-50 p-2 text-[#16835e]">{icon}</span></div><p className="mt-3 text-3xl font-bold tracking-tight">{value}</p><p className="mt-1 text-xs text-slate-400">{detail}</p></div>; }
function IssueCard({issue,onStatusChange}:{issue:Issue;onStatusChange:(id:number,status:string)=>void}) {
  const Icon=categoryIcon[issue.category]||CircleAlert;
  const hasCoordinates = typeof issue.latitude === "number" && typeof issue.longitude === "number";
  const photoSrc = issue.photo_url ? (issue.photo_url.startsWith("http") ? issue.photo_url : API + issue.photo_url) : null;
  return <article className="rounded-2xl border border-[#e4ebe6] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-900/5">
    <div className="flex items-start justify-between gap-3"><span className="inline-flex items-center gap-2 rounded-lg bg-[#f0f6f2] px-2.5 py-1.5 text-xs font-semibold text-[#38775a]"><Icon size={14}/>{issue.category}</span><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle[issue.status]||statusStyle.Reported}`}>{issue.status}</span></div>
    {photoSrc && <img src={photoSrc} alt={issue.title} className="mt-4 h-44 w-full rounded-xl object-cover"/>}
    <h3 className="mt-4 text-base font-bold">{issue.title}</h3><p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{issue.description}</p>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><span className="flex items-center gap-1.5 text-xs text-slate-400"><MapPin size={14}/>{issue.location}</span><span className="text-[11px] font-medium text-slate-400">#{String(issue.id).slice(-4)}</span></div>
    {hasCoordinates && <a className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#176b50] hover:underline" href={`https://www.openstreetmap.org/?mlat=${issue.latitude}&mlon=${issue.longitude}#map=17/${issue.latitude}/${issue.longitude}`} target="_blank" rel="noreferrer"><MapPin size={13}/> View on map</a>}
    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-xs font-medium text-slate-500">Authority update</span><select aria-label={"Update status for " + issue.title} value={issue.status} onChange={event=>onStatusChange(issue.id,event.target.value)} className="rounded-lg border border-[#dce6df] bg-white px-2.5 py-2 text-xs font-medium text-slate-700"><option>Reported</option><option>Verified</option><option>In Progress</option><option>Resolved</option></select></div>
  </article>;
}
function Step({n,title,body}:{n:string;title:string;body:string}) { return <div className="rounded-2xl bg-[#f6f8f7] p-5"><span className="text-xs font-bold tracking-widest text-[#16835e]">{n}</span><h3 className="mt-3 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{body}</p></div>; }
function Field({label,children}:{label:string;children:React.ReactNode}) { return <label className="block text-sm font-semibold text-slate-700">{label}{children}</label>; }

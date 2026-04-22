"use client";
import { useState } from "react";
import { createRecord, updateRecord, deleteRecord } from "./actions";
import { Trash2, Edit3, Save, X, Calendar, MapPin, AlignLeft, CheckCircle2, Download, FileJson, FileText, Table, FileCode } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function HistoryUI({ initialRecords }: { initialRecords: any[] }) {
  const [records, setRecords] = useState(initialRecords);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState("");

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });
    
    const formData = new FormData(e.currentTarget);
    const res = await createRecord(null, formData);
    
    if (res.success) {
      setMessage({ text: res.message, type: "success" });
      (e.target as HTMLFormElement).reset();
      window.location.reload(); 
    } else {
      setMessage({ text: res.error, type: "error" });
      setLoading(false);
    }
  };

  const handleUpdate = async (id: string) => {
    const res = await updateRecord(id, editNotes);
    if (res.success) {
      window.location.reload();
    } else {
      alert("Error updating: " + res.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this record?")) return;
    const res = await deleteRecord(id);
    if (res.success) {
      window.location.reload();
    } else {
      alert("Error deleting: " + res.error);
    }
  };

  // ──────────────────────────────────────────────────────────────────
  // Exports
  // ──────────────────────────────────────────────────────────────────
  const exportJSON = () => {
    downloadFile(JSON.stringify(records, null, 2), 'weather_records.json', 'application/json');
  };

  const exportCSV = () => {
    const headers = ['ID', 'Location', 'Start Date', 'End Date', 'Avg Temp (F)', 'Notes', 'Created At'];
    const rows = records.map(r => [
      r._id,
      `"${r.location}"`,
      r.start_date,
      r.end_date,
      r.avg_temp ? r.avg_temp.toFixed(1) : 'N/A',
      `"${r.notes?.replace(/"/g, '""') || ''}"`,
      r.created_at
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadFile(csvContent, 'weather_records.csv', 'text/csv');
  };

  const exportXML = () => {
    const xmlRows = records.map(r => `
  <record>
      <id>${r._id}</id>
      <location>${r.location}</location>
      <startDate>${r.start_date}</startDate>
      <endDate>${r.end_date}</endDate>
      <avgTemp>${r.avg_temp ? r.avg_temp.toFixed(1) : 'N/A'}</avgTemp>
      <notes>${r.notes || ''}</notes>
      <createdAt>${r.created_at}</createdAt>
  </record>`).join('');
    const xml = `<?xml version="1.0" encoding="UTF-8"?><weatherRecords>${xmlRows}\n</weatherRecords>`;
    downloadFile(xml, 'weather_records.xml', 'application/xml');
  };

  const exportMarkdown = () => {
    const headers = '| Location | Start Date | End Date | Avg Temp | Notes |';
    const divider = '|---|---|---|---|---|';
    const rows = records.map(r => `| ${r.location} | ${r.start_date} | ${r.end_date} | ${r.avg_temp ? r.avg_temp.toFixed(1) + '°F' : 'N/A'} | ${r.notes?.replace(/\|/g, '\\|') || ''} |`);
    const md = [headers, divider, ...rows].join('\n');
    downloadFile(md, 'weather_records.md', 'text/markdown');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Weather History Records", 14, 15);
    const tableData = records.map(r => [
      r.location, r.start_date, r.end_date, r.avg_temp ? r.avg_temp.toFixed(1) : 'N/A', r.notes || ''
    ]);
    autoTable(doc, {
      head: [['Location', 'Start Date', 'End Date', 'Avg Temp', 'Notes']],
      body: tableData,
      startY: 20
    });
    doc.save('weather_records.pdf');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start pb-20">
      {/* CREATE FORM */}
      <div className="w-full lg:w-1/3 bg-white/10 border border-white/10 p-6 rounded-3xl backdrop-blur-md">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          New Query
        </h2>
        
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs text-white/50 mb-1 flex items-center gap-1.5"><MapPin size={12}/> Location</label>
            <input name="location" required type="text" placeholder="e.g. London, US" className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-white/40" />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <div>
               <label className="text-xs text-white/50 mb-1 flex items-center gap-1.5"><Calendar size={12}/> Start Date</label>
               <input name="start_date" required type="date" className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-white/40 [&::-webkit-calendar-picker-indicator]:invert" />
             </div>
             <div>
               <label className="text-xs text-white/50 mb-1 flex items-center gap-1.5"><Calendar size={12}/> End Date</label>
               <input name="end_date" required type="date" className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-white/40 [&::-webkit-calendar-picker-indicator]:invert" />
             </div>
          </div>

          <div>
             <label className="text-xs text-white/50 mb-1 flex items-center gap-1.5"><AlignLeft size={12}/> Notes (Optional)</label>
             <textarea name="notes" placeholder="Why are you pulling this range?" rows={2} className="w-full resize-none bg-black/30 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-white/40" />
          </div>

          <button disabled={loading} type="submit" className="w-full bg-white/20 hover:bg-white/30 text-white font-medium py-2.5 rounded-xl transition-all disabled:opacity-50 mt-4 flex justify-center items-center gap-2">
            {loading ? "Querying Database..." : "Fetch & Store"}
          </button>
          
          {message.text && (
            <div className={`p-3 rounded-lg text-sm mt-4 flex items-start gap-2 ${message.type === 'error' ? 'bg-red-500/20 text-red-200' : 'bg-green-500/20 text-green-200'}`}>
               {message.type === 'success' && <CheckCircle2 size={16} className="mt-0.5 shrink-0"/>}
               {message.text}
            </div>
          )}
        </form>
      </div>

      {/* READ / UPDATE / DELETE LIST */}
      <div className="w-full lg:flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
          <h2 className="text-xl font-bold">Saved Records Database</h2>
          
          {records.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-white/50 font-medium mr-1 uppercase tracking-widest hidden lg:block">Export</span>
              <button onClick={exportCSV} className="p-2 bg-white/5 hover:bg-white/20 rounded-lg text-white/80 transition-colors border border-white/10 flex items-center gap-1.5 text-xs font-medium" title="Export CSV" type="button"><Table size={14} /> CSV</button>
              <button onClick={exportJSON} className="p-2 bg-white/5 hover:bg-white/20 rounded-lg text-white/80 transition-colors border border-white/10 flex items-center gap-1.5 text-xs font-medium" title="Export JSON" type="button"><FileJson size={14} /> JSON</button>
              <button onClick={exportXML} className="p-2 bg-white/5 hover:bg-white/20 rounded-lg text-white/80 transition-colors border border-white/10 flex items-center gap-1.5 text-xs font-medium" title="Export XML" type="button"><FileCode size={14} /> XML</button>
              <button onClick={exportMarkdown} className="p-2 bg-white/5 hover:bg-white/20 rounded-lg text-white/80 transition-colors border border-white/10 flex items-center gap-1.5 text-xs font-medium" title="Export Markdown" type="button"><FileText size={14} /> MD</button>
              <button onClick={exportPDF} className="p-2 bg-white/5 hover:bg-white/20 rounded-lg text-white/80 transition-colors border border-white/10 flex items-center gap-1.5 text-xs font-medium" title="Export PDF" type="button"><Download size={14} /> PDF</button>
            </div>
          )}
        </div>
        
        {records.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-3xl p-10 text-center text-white/40">
             No persistent records found. Make your first query!
          </div>
        ) : (
          <div className="space-y-3">
             {records.map((r) => (
                <div key={r._id} className="bg-white/5 hover:bg-white/10 transition-colors border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row gap-4 justify-between group">
                   
                   <div className="flex-1">
                     <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg">{r.location}</h3>
                        <span className="bg-white/10 text-white/70 px-2 py-0.5 rounded-md text-xs">
                           {r.start_date} to {r.end_date}
                        </span>
                     </div>
                     
                     <div className="text-2xl font-black mb-3 text-blue-200">
                        {r.avg_temp ? `${r.avg_temp.toFixed(1)}°F Avg` : 'N/A'}
                     </div>

                     {editingId === r._id ? (
                        <div className="mt-2 flex items-start gap-2 max-w-sm">
                           <textarea autoFocus value={editNotes} onChange={e => setEditNotes(e.target.value)} className="flex-1 bg-black/50 border border-white/20 rounded-lg p-2 text-sm focus:outline-none" rows={2}/>
                           <div className="flex flex-col gap-1">
                              <button onClick={() => handleUpdate(r._id)} className="bg-green-500/30 hover:bg-green-500/50 p-1.5 rounded-lg text-green-300 transition-colors"><Save size={14}/></button>
                              <button onClick={() => setEditingId(null)} className="bg-white/10 hover:bg-white/20 p-1.5 rounded-lg text-white/50 transition-colors"><X size={14}/></button>
                           </div>
                        </div>
                     ) : (
                        <div className="text-sm text-white/50 flex items-center gap-2">
                           <AlignLeft size={12}/>
                           {r.notes || <span className="italic opacity-50">No notes provided</span>}
                        </div>
                     )}
                   </div>

                   <div className="flex gap-2 items-start opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      {editingId !== r._id && (
                        <button onClick={() => { setEditingId(r._id); setEditNotes(r.notes || ""); }} className="bg-white/10 hover:bg-white/20 p-2 rounded-xl text-white/70 transition-colors" title="Edit">
                           <Edit3 size={16}/>
                        </button>
                      )}
                      <button onClick={() => handleDelete(r._id)} className="bg-red-500/10 hover:bg-red-500/30 border border-red-500/20 p-2 rounded-xl text-red-400 transition-colors" title="Delete">
                         <Trash2 size={16}/>
                      </button>
                   </div>
                   
                   <div className="md:hidden absolute top-4 right-4 text-xs text-white/20">
                      ID {r._id.slice(-4)}
                   </div>
                </div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}

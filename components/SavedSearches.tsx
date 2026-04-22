"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import {
  BookmarkPlus,
  Trash2,
  Edit3,
  Check,
  X,
  Download,
  ChevronDown,
  ChevronUp,
  Database,
} from "lucide-react";
import { SavedSearch, WeatherData } from "@/lib/types";
import {
  createSavedSearch,
  readAllSavedSearches,
  updateSavedSearch,
  deleteSavedSearch,
  deleteAllSavedSearches,
  exportData,
  downloadFile,
} from "@/lib/crud";

interface SavedSearchesProps {
  currentWeather: WeatherData | null;
  currentQuery: string;
  onLoadSearch: (lat: number, lon: number) => void;
}

export default function SavedSearches({
  currentWeather,
  currentQuery,
  onLoadSearch,
}: SavedSearchesProps) {
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editError, setEditError] = useState("");

  // READ — load from localStorage on mount and when panel opens
  useEffect(() => {
    setSearches(readAllSavedSearches());
  }, [isOpen]);

  // ─── CREATE ────────────────────────────────────────────────────────────────
  function handleSaveCurrent() {
    if (!currentWeather) return;
    setSaveError("");
    setSaveSuccess("");
    try {
      createSavedSearch({
        query: currentQuery || "GPS",
        label: currentWeather.name,
        locationName: `${currentWeather.name}, ${currentWeather.country}`,
        lat: currentWeather.lat,
        lon: currentWeather.lon,
        temp: currentWeather.temp,
        description: currentWeather.description,
        icon: currentWeather.icon,
        notes: "",
      });
      setSearches(readAllSavedSearches());
      setSaveSuccess(`"${currentWeather.name}" saved!`);
      setTimeout(() => setSaveSuccess(""), 3000);
    } catch (e: unknown) {
      setSaveError(e instanceof Error ? e.message : "Failed to save.");
      setTimeout(() => setSaveError(""), 4000);
    }
  }

  // ─── UPDATE ────────────────────────────────────────────────────────────────
  function startEdit(s: SavedSearch) {
    setEditingId(s.id);
    setEditLabel(s.label);
    setEditNotes(s.notes);
    setEditError("");
  }

  function commitEdit(id: string) {
    setEditError("");
    try {
      updateSavedSearch(id, { label: editLabel, notes: editNotes });
      setSearches(readAllSavedSearches());
      setEditingId(null);
    } catch (e: unknown) {
      setEditError(e instanceof Error ? e.message : "Update failed.");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditError("");
  }

  // ─── DELETE ────────────────────────────────────────────────────────────────
  function handleDelete(id: string) {
    deleteSavedSearch(id);
    setSearches(readAllSavedSearches());
  }

  function handleDeleteAll() {
    if (!confirm("Delete ALL saved searches? This cannot be undone.")) return;
    deleteAllSavedSearches();
    setSearches([]);
  }

  // ─── EXPORT ────────────────────────────────────────────────────────────────
  function handleExport(format: "json" | "csv" | "markdown") {
    const content = exportData(format);
    const ext = format === "markdown" ? "md" : format;
    const mime =
      format === "json"
        ? "application/json"
        : format === "csv"
        ? "text/csv"
        : "text/markdown";
    downloadFile(content, `weather-searches.${ext}`, mime);
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-6">
      {/* Header bar */}
      <div className="flex items-center justify-between bg-white/10 border border-white/15 rounded-2xl px-5 py-3 backdrop-blur-sm">
        <button
          onClick={() => setIsOpen((o) => !o)}
          className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
        >
          <Database size={16} />
          <span className="text-sm font-medium">
            Saved Searches ({searches.length})
          </span>
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {currentWeather && (
          <button
            onClick={handleSaveCurrent}
            className="flex items-center gap-1.5 text-xs bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-1.5 rounded-lg text-white transition-all"
          >
            <BookmarkPlus size={13} />
            Save Current
          </button>
        )}
      </div>

      {/* Feedback messages */}
      {saveSuccess && (
        <p className="mt-2 text-center text-green-300 text-xs">{saveSuccess}</p>
      )}
      {saveError && (
        <p className="mt-2 text-center text-red-300 text-xs">{saveError}</p>
      )}

      {/* Expanded panel */}
      {isOpen && (
        <div className="mt-2 bg-white/10 border border-white/15 rounded-2xl backdrop-blur-sm overflow-hidden">
          {searches.length === 0 ? (
            <div className="text-center py-10 text-white/40 text-sm">
              No saved searches yet. Search for a city and click "Save Current".
            </div>
          ) : (
            <>
              {/* Export + Delete All row */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <span className="text-white/50 text-xs uppercase tracking-wider">
                  {searches.length} record{searches.length !== 1 ? "s" : ""}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-white/40 text-xs">Export:</span>
                  {(["json", "csv", "markdown"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => handleExport(fmt)}
                      className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg text-white/70 hover:text-white transition-all"
                    >
                      <Download size={11} />
                      {fmt === "markdown" ? "MD" : fmt.toUpperCase()}
                    </button>
                  ))}
                  <button
                    onClick={handleDeleteAll}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors ml-2"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Records list */}
              <ul className="divide-y divide-white/10 max-h-96 overflow-y-auto">
                {searches.map((s) => (
                  <li key={s.id} className="px-4 py-3">
                    {editingId === s.id ? (
                      /* ── EDIT MODE ── */
                      <div className="space-y-2">
                        <input
                          value={editLabel}
                          onChange={(e) => setEditLabel(e.target.value)}
                          placeholder="Label"
                          className="w-full px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-white/40"
                        />
                        <textarea
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Notes (optional)"
                          rows={2}
                          className="w-full px-3 py-1.5 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-white/40 resize-none"
                        />
                        {editError && (
                          <p className="text-red-300 text-xs">{editError}</p>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => commitEdit(s.id)}
                            className="flex items-center gap-1 text-xs bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-3 py-1.5 rounded-lg transition-all"
                          >
                            <Check size={12} /> Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white/60 px-3 py-1.5 rounded-lg transition-all"
                          >
                            <X size={12} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* ── READ MODE ── */
                      <div className="flex items-start gap-3">
                        <Image
                          src={`https://openweathermap.org/img/wn/${s.icon}@2x.png`}
                          alt={s.description}
                          width={36}
                          height={36}
                          className="shrink-0 -mt-1"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="text-white font-semibold text-sm truncate">
                              {s.label}
                            </span>
                            <span className="text-white/40 text-xs truncate">
                              {s.locationName}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-white/60 text-xs">
                              {s.temp}°F · {s.description}
                            </span>
                            <span className="text-white/30 text-xs">
                              {new Date(s.savedAt).toLocaleDateString()}
                            </span>
                          </div>
                          {s.notes && (
                            <p className="text-white/50 text-xs mt-1 italic">{s.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => onLoadSearch(s.lat, s.lon)}
                            className="text-xs text-blue-300 hover:text-white transition-colors"
                          >
                            Load
                          </button>
                          <button
                            onClick={() => startEdit(s)}
                            className="text-white/40 hover:text-white transition-colors"
                            title="Edit label / notes"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(s.id)}
                            className="text-white/40 hover:text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
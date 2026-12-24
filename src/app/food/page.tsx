"use client";

import { useEffect, useState } from "react";

export default function Food() {
  const [photo, setPhoto] = useState("");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setPhoto(localStorage.getItem("foodPhoto") || "");
    setTitle(localStorage.getItem("foodTitle") || "");
    setNote(localStorage.getItem("foodNote") || "");
  }, []);

  function selectPhoto(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Choose an image smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(String(reader.result));
      setSaved(false);
      setError("");
    };

    reader.readAsDataURL(file);
  }

  function save() {
    try {
      localStorage.setItem("foodPhoto", photo);
      localStorage.setItem("foodTitle", title);
      localStorage.setItem("foodNote", note);
      setSaved(true);
      setError("");
    } catch {
      setError("Not enough browser storage.");
    }
  }

  return (
    <main className="space-y-6 pb-6">

      <header>
        <h1 className="text-[28px] font-bold tracking-tight">
          Food journal
        </h1>

        <p className="mt-1 text-sm text-mute">
          Your meals and recipe inspiration
        </p>
      </header>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">
            Meal photo
          </h2>

          {photo && (
            <button
              className="text-xs text-mute"
              onClick={() => {
                setPhoto("");
                setSaved(false);
              }}
            >
              Remove
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-card">

          {photo ? (
            <img
              src={photo}
              alt="Meal preview"
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 py-10">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 text-2xl text-lime">
                +
              </div>

              <span className="text-sm font-semibold">
                Add a photo
              </span>

              <span className="text-xs text-mute">
                Image files up to 2 MB
              </span>

              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) =>
                  selectPhoto(e.target.files?.[0])
                }
              />
            </label>
          )}

          {photo && (
            <label className="block cursor-pointer border-t border-white/10 p-3 text-center text-sm text-lime">
              Change photo

              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) =>
                  selectPhoto(e.target.files?.[0])
                }
              />
            </label>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Meal name
          </label>

          <input
            className="w-full rounded-xl border border-white/10 bg-card p-3 text-sm outline-none focus:border-lime"
            placeholder="e.g. Homemade vegetable pulao"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSaved(false);
            }}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Recipe notes
          </label>

          <textarea
            className="min-h-28 w-full resize-none rounded-xl border border-white/10 bg-card p-3 text-sm outline-none focus:border-lime"
            placeholder="Ingredients, preparation or ideas..."
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setSaved(false);
            }}
          />
        </div>
      </section>

      <button
        className="btn"
        onClick={save}
      >
        {saved ? "✓ Entry saved" : "Save entry"}
      </button>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <p className="text-center text-xs text-mute">
        Private · Stored on this device
      </p>

    </main>
  );
}
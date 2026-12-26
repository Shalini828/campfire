"use client";

import { useEffect, useState } from "react";
import { Plus, Search, ImagePlus, ArrowLeft, Trash2 } from "lucide-react";

import {
  getRecipes,
  saveRecipes,
  compressPhoto,
  type Recipe,
} from "@/lib/recipes";

export default function Food() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [draft, setDraft] = useState<Recipe | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setRecipes(getRecipes());
  }, []);

  const filtered = recipes.filter((recipe) =>
    `${recipe.title} ${recipe.note}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function createRecipe() {
    setError("");

    if (recipes.length >= 12) {
      setError("Your local recipe collection is full.");
      return;
    }

    setDraft({
      id: crypto.randomUUID(),
      title: "",
      note: "",
      photo: "",
      updatedAt: null,
    });
  }

  async function upload(file?: File) {
    if (!file || !draft) return;

    const id = draft.id;

    setProcessing(true);
    setError("");

    try {
      const photo = await compressPhoto(file);

      setDraft((current) =>
        current?.id === id
          ? { ...current, photo }
          : current
      );
    } catch {
      setError("Could not process the selected image.");
    } finally {
      setProcessing(false);
    }
  }

  function save() {
    if (!draft || !draft.title.trim()) {
      setError("Enter a recipe name.");
      return;
    }

    const updated = [
      {
        ...draft,
        title: draft.title.trim(),
        updatedAt: new Date().toISOString(),
      },
      ...recipes.filter((recipe) => recipe.id !== draft.id),
    ];

    try {
      saveRecipes(updated);
      setRecipes(updated);
      setDraft(null);
      setError("");
    } catch {
      setError("Could not save. Browser storage may be full.");
    }
  }

  function remove() {
    if (!draft) return;

    if (!window.confirm("Delete this saved recipe?")) return;

    const updated = recipes.filter(
      (recipe) => recipe.id !== draft.id
    );

    try {
      saveRecipes(updated);
      setRecipes(updated);
      setDraft(null);
      setError("");
    } catch {
      setError("Could not delete recipe.");
    }
  }

  if (draft) {
    return (
      <main className="space-y-5 pb-6">

        <button
          onClick={() => {
            setDraft(null);
            setError("");
          }}
          className="flex items-center gap-2 text-sm text-mute"
        >
          <ArrowLeft size={16} />
          Collection
        </button>

        <h1 className="text-[28px] font-bold tracking-tight">
          {recipes.some((r) => r.id === draft.id)
            ? "Edit recipe"
            : "New recipe"}
        </h1>

        <label className="flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-card">

          {draft.photo ? (
            <img
              src={draft.photo}
              alt="Recipe preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-3 text-mute">
              <ImagePlus size={28} strokeWidth={1.5} />

              <span className="text-sm">
                {processing ? "Processing..." : "Add recipe photo"}
              </span>
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => upload(e.target.files?.[0])}
          />

        </label>

        {draft.photo && (
          <button
            className="text-xs text-mute"
            onClick={() => setDraft({ ...draft, photo: "" })}
          >
            Remove photo
          </button>
        )}

        <div>
          <label className="mb-2 block text-sm">
            Recipe name
          </label>

          <input
            value={draft.title}
            maxLength={80}
            onChange={(e) =>
              setDraft({ ...draft, title: e.target.value })
            }
            placeholder="Name your recipe"
            className="w-full rounded-xl border border-white/10 bg-card p-4 text-sm outline-none focus:border-lime"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm">
            Ingredients & notes
          </label>

          <textarea
            value={draft.note}
            maxLength={2000}
            onChange={(e) =>
              setDraft({ ...draft, note: e.target.value })
            }
            placeholder="Write ingredients and preparation steps..."
            className="min-h-40 w-full rounded-xl border border-white/10 bg-card p-4 text-sm outline-none focus:border-lime"
          />
        </div>

        <button
          className="btn"
          disabled={processing}
          onClick={save}
        >
          Save recipe
        </button>

        {recipes.some((r) => r.id === draft.id) && (
          <button
            onClick={remove}
            className="flex w-full items-center justify-center gap-2 py-3 text-sm text-red-400"
          >
            <Trash2 size={16} />
            Delete recipe
          </button>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

      </main>
    );
  }

  return (
    <main className="space-y-6 pb-6">

      <header className="flex items-center justify-between">

        <div>
          <h1 className="text-[28px] font-bold tracking-tight">
            Food collection
          </h1>

          <p className="mt-1 text-sm text-mute">
            {recipes.length} saved recipes
          </p>
        </div>

        <button
          onClick={createRecipe}
          aria-label="Add recipe"
          className="rounded-xl bg-lime p-3 text-black"
        >
          <Plus size={23} />
        </button>

      </header>

      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-card px-4">

        <Search size={18} className="text-mute" />

        <input
          className="w-full bg-transparent py-4 text-sm outline-none"
          placeholder="Search your recipes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {filtered.length === 0 ? (
        <section className="rounded-2xl border border-white/10 bg-card p-8 text-center">

          <ImagePlus size={30} className="mx-auto text-mute" />

          <p className="mt-4 text-sm font-semibold">
            {search ? "No matching recipes" : "Your collection is empty"}
          </p>

          {!search && (
            <button
              onClick={createRecipe}
              className="mt-4 text-sm text-lime"
            >
              Add your first recipe →
            </button>
          )}

        </section>
      ) : (
        <div className="grid grid-cols-2 gap-3">

          {filtered.map((recipe) => (
            <button
              key={recipe.id}
              onClick={() => {
                setDraft({ ...recipe });
                setError("");
              }}
              className="overflow-hidden rounded-xl border border-white/10 bg-card text-left"
            >

              {recipe.photo ? (
                <img
                  src={recipe.photo}
                  alt={recipe.title}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-white/5">
                  <ImagePlus size={24} className="text-mute" />
                </div>
              )}

              <div className="p-3">

                <h2 className="truncate text-sm font-semibold">
                  {recipe.title}
                </h2>

                <p className="mt-1 line-clamp-2 text-xs text-mute">
                  {recipe.note || "View recipe"}
                </p>

              </div>

            </button>
          ))}

        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      <p className="text-center text-xs text-mute">
        Private collection · Stored on this device
      </p>

    </main>
  );
}
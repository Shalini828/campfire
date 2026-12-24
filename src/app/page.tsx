const squad = [
  { name: "You", done: false },
  { name: "Aman", done: true },
  { name: "Priya", done: true },
];

export default function Today() {
  const done = squad.filter((f) => f.done).length;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Your fire is waiting for you</h1>

      <div className="rounded-3xl bg-glow py-10 text-center">
        <div className="text-7xl" role="img" aria-label="campfire">🔥</div>
        <p className="mt-3 text-mute">{done} of {squad.length} friends showed up today</p>
      </div>

      <ul className="space-y-2">
        {squad.map((f) => (
          <li key={f.name} className="flex justify-between rounded-xl bg-card p-4">
            <span>{f.name}</span>
            <span className={f.done ? "text-lime" : "text-mute"}>{f.done ? "Done" : "Not yet"}</span>
          </li>
        ))}
      </ul>

      <button className="btn">Start workout</button>
      <button className="w-full py-2 font-semibold text-mute">Busy? Do 5 minutes</button>
    </div>
  );
}

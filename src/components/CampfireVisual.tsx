export default function CampfireVisual({
  active,
}: {
  active: boolean;
}) {
  return (
    <div className="relative flex h-48 items-center justify-center overflow-hidden" aria-hidden="true">

      <div
        className="campfire-glow"
        style={{ opacity: active ? 0.9 : 0.55 }}
      />

      <div className="relative h-36 w-40">

        <div className="campfire-flame flame-main" />
        <div className="campfire-flame flame-left" />
        <div className="campfire-flame flame-inner" />

        <div className="absolute bottom-3 left-7 h-3 w-28 rotate-12 rounded-full bg-[#69452b]" />
        <div className="absolute bottom-3 left-7 h-3 w-28 -rotate-12 rounded-full bg-[#9b6944]" />

        <span className="campfire-ember left-12" />
        <span className="campfire-ember left-20 [animation-delay:1s]" />
        <span className="campfire-ember left-28 [animation-delay:2s]" />

      </div>
    </div>
  );
}
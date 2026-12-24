"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function Camera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(false);

  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [motion, setMotion] = useState(false);
  const [error, setError] = useState("");

  // Start camera
  async function startCamera() {
    setLoading(true);
    setError("");
    setMotion(false);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access is unavailable.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      if (!mountedRef.current || !videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      videoRef.current.srcObject = stream;

      setActive(true);
    } catch {
      if (mountedRef.current) {
        setError(
          "Camera unavailable. Check your browser permissions."
        );
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }

  // Stop camera
  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setActive(false);
    setMotion(false);
  }

  // Clean up camera when leaving the page
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  // Local motion detection
  useEffect(() => {
    if (!active) return;

    const canvas = document.createElement("canvas");

    canvas.width = 64;
    canvas.height = 36;

    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!ctx) return;

    let previous: Uint8ClampedArray | null = null;

    const timer = setInterval(() => {
      const video = videoRef.current;

      if (!video || video.readyState < 2) return;

      ctx.drawImage(video, 0, 0, 64, 36);

      const current = ctx.getImageData(
        0,
        0,
        64,
        36
      ).data;

      if (previous) {
        let difference = 0;

        for (let i = 0; i < current.length; i += 4) {
          difference += Math.abs(current[i] - previous[i]);
          difference += Math.abs(current[i + 1] - previous[i + 1]);
          difference += Math.abs(current[i + 2] - previous[i + 2]);
        }

        const average = difference / (64 * 36 * 3);

        setMotion(average > 9);
      }

      previous = current;
    }, 400);

    return () => clearInterval(timer);
  }, [active]);

  return (
    <main className="space-y-5 pb-6">

      {/* Header */}

      <header>
        <Link href="/" className="text-sm text-mute">
          ← Back to Today
        </Link>

        <h1 className="mt-4 text-[28px] font-bold tracking-tight">
          Movement studio
        </h1>

        <p className="mt-1 text-sm text-mute">
          Private camera practice
        </p>
      </header>

      {/* Camera preview */}

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-card">

        <div className="flex items-center justify-between p-4">

          <span className="text-sm font-semibold">
            Camera preview
          </span>

          <span
            className={`flex items-center gap-2 text-xs ${
              active ? "text-lime" : "text-mute"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                active ? "bg-lime" : "bg-white/30"
              }`}
            />

            {active ? "Active" : "Offline"}
          </span>

        </div>

        <div className="relative aspect-video bg-black">

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-contain"
            style={{ transform: "scaleX(-1)" }}
          />

          {!active && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black">

              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10">

                <span className="text-xl text-mute">◉</span>

              </div>

              <p className="text-sm font-semibold">
                Camera is off
              </p>

              <p className="text-xs text-mute">
                Enable it when you're ready.
              </p>

            </div>
          )}

        </div>

      </section>

      {/* Camera control */}

      <button
        type="button"
        className="btn disabled:opacity-40"
        disabled={loading}
        onClick={active ? stopCamera : startCamera}
      >
        {loading
          ? "Connecting..."
          : active
            ? "Stop camera"
            : "Enable camera"}
      </button>

      {/* Motion detection status */}

      {active && (
        <section className="rounded-2xl border border-white/10 bg-card p-4">

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              Scene motion
            </h2>

            <span
              className={`rounded-full px-3 py-1 text-xs ${
                motion
                  ? "bg-lime/10 text-lime"
                  : "bg-white/5 text-mute"
              }`}
            >
              {motion ? "Motion detected" : "Scene still"}
            </span>
          </div>

          <p className="mt-3 text-xs text-mute">
            Detects changes between camera frames.
          </p>

        </section>
      )}

      {/* Practice reminders */}

      <section className="rounded-xl border border-white/10 bg-card p-4">

        <h2 className="text-sm font-semibold">
          Practice reminders
        </h2>

        <ul className="mt-3 space-y-3 text-sm text-mute">

          <li>• Keep your surroundings clear.</li>
          <li>• Move at a comfortable pace.</li>
          <li>• Take breaks whenever needed.</li>

        </ul>

      </section>

      {error && (
        <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Privacy note */}

      <p className="text-center text-xs text-mute">
        On-device processing · No recording · No uploads
      </p>

    </main>
  );
}
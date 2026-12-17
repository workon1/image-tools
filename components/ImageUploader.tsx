"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { ACCEPTED_EXTENSIONS, ACCEPTED_MIME_TYPES, MAX_FILE_SIZE_LABEL } from "@/lib/constants";
import { acceptAttribute } from "@/lib/fileUtils";
import { formatLabel, formatToMimeType, type ImageFormat } from "@/lib/formatUtils";

type ImageUploaderProps = {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  compact?: boolean;
  acceptedFormat?: ImageFormat;
};

function acceptForFormat(acceptedFormat?: ImageFormat): string {
  if (!acceptedFormat) return acceptAttribute(ACCEPTED_EXTENSIONS, ACCEPTED_MIME_TYPES);
  if (acceptedFormat === "jpeg") return "image/jpeg,image/jpg,.jpg,.jpeg";
  if (acceptedFormat === "png") return "image/png,.png";
  return `${formatToMimeType(acceptedFormat)},.webp`;
}

function cameraErrorMessage(error: unknown): string {
  const name = error && typeof error === "object" && "name" in error ? String(error.name) : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Camera permission was blocked. Allow camera access in your browser bar, or use Choose images above.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "No camera was found on this device. Use Choose images above or drag a photo here.";
  }
  return "Live camera capture isn’t available right now. Use Choose images above instead.";
}

function subscribeCoarsePointer(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia("(pointer: coarse)");
  if (typeof mql.addEventListener === "function") {
    mql.addEventListener("change", callback);
    return () => mql.removeEventListener("change", callback);
  }
  mql.addListener?.(callback);
  return () => mql.removeListener?.(callback);
}

function getCoarsePointerSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function ImageUploader({
  onFiles,
  disabled = false,
  compact = false,
  acceptedFormat,
}: ImageUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [dragging, setDragging] = useState(false);
  const isCoarsePointer = useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointerSnapshot,
    () => false,
  );
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const hintId = `${inputId}-hint`;

  // Cameras output JPEG; hide Use camera on PNG-locked or WebP-locked pages so captures aren't rejected.
  const cameraAllowed = !compact && (!acceptedFormat || acceptedFormat === "jpeg");

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
    setCameraStarting(false);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!cameraOpen || !videoRef.current || !streamRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    const playResult = videoRef.current.play?.();
    if (playResult && typeof playResult.catch === "function") {
      void playResult.catch(() => {});
    }
  }, [cameraOpen]);

  const emitFiles = useCallback(
    (fileList: FileList | File[] | null) => {
      if (!fileList) return;
      const files = Array.from(fileList);
      if (files.length === 0) return;
      setCameraError(null);
      onFiles(files);
    },
    [onFiles],
  );

  useEffect(() => {
    if (compact || disabled) return;
    function handleDocumentPaste(event: ClipboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      const items = event.clipboardData?.items;
      if (!items) return;
      const pasted: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) pasted.push(file);
        }
      }
      if (pasted.length > 0) {
        emitFiles(pasted);
      }
    }
    document.addEventListener("paste", handleDocumentPaste);
    return () => document.removeEventListener("paste", handleDocumentPaste);
  }, [compact, disabled, emitFiles]);

  async function openDesktopCamera() {
    if (disabled || cameraStarting) return;
    setCameraError(null);

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Live camera capture isn’t supported in this browser. Use Choose images above.");
      return;
    }

    setCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch (error) {
      setCameraError(cameraErrorMessage(error));
    } finally {
      setCameraStarting(false);
    }
  }

  function captureCameraPhoto() {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) {
      setCameraError("Camera feed is still starting. Wait a moment and try Capture photo again.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      stopCameraStream();
      setCameraError("Could not capture frame from camera. Use Choose images above instead.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        canvas.width = 0;
        canvas.height = 0;
        stopCameraStream();
        if (!blob) {
          setCameraError("Could not save captured photo. Use Choose images above instead.");
          return;
        }
        const photo = new File([blob], "camera-photo.jpg", { type: "image/jpeg" });
        onFiles([photo]);
      },
      "image/jpeg",
      0.92,
    );
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (disabled) return;
    event.dataTransfer.dropEffect = "copy";
    setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node)) return;
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    emitFiles(event.dataTransfer.files);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    emitFiles(event.target.files);
    event.target.value = "";
  }

  const formatHint = acceptedFormat ? `${formatLabel(acceptedFormat)} files` : "JPG, PNG, and WebP";

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`block cursor-pointer focus-within:ring-2 focus-within:ring-accent rounded-3xl border-2 border-dashed text-center transition-[border-color,background-color,box-shadow] duration-150 ${
          dragging
            ? "border-accent bg-accent/5 shadow-[var(--shadow-lift)]"
            : "border-line bg-paper/60 hover:border-accent/50 hover:bg-accent/[0.03]"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""} ${compact ? "p-4 sm:p-6" : "p-6 sm:p-14"}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className="sr-only"
          accept={acceptForFormat(acceptedFormat)}
          multiple
          disabled={disabled}
          onChange={handleChange}
          aria-describedby={hintId}
        />
        <span
          aria-hidden="true"
          className={`mx-auto grid place-items-center rounded-full bg-accent/10 text-accent ${compact ? "h-12 w-12" : "h-16 w-16"}`}
        >
          <svg
            viewBox="0 0 24 24"
            className={compact ? "h-6 w-6" : "h-8 w-8"}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 16V4m0 0 4 4M12 4 8 8M5 16.5V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span
          className={`block font-semibold tracking-tight text-ink ${compact ? "mt-3 text-base" : "mt-5 text-lg sm:text-xl"}`}
        >
          Drop images here, or click to browse
        </span>
        <span id={hintId} className="mx-auto mt-2 block max-w-lg text-sm leading-6 text-muted">
          {formatHint}. Up to {MAX_FILE_SIZE_LABEL} per image. Select multiple files or paste an
          image. Files stay in this browser and are not uploaded.
        </span>
        <span className="btn-primary mt-6 !inline-flex">
          {compact ? "Replace image" : "Choose images"}
        </span>
      </label>

      {cameraAllowed ? (
        <div className="mt-3 text-center">
          {isCoarsePointer ? (
            <label className="inline-flex min-h-11 items-center cursor-pointer focus-within:ring-2 focus-within:ring-accent text-sm font-medium text-accent hover:underline">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                disabled={disabled}
                onChange={handleChange}
              />
              Use camera
            </label>
          ) : (
            <button
              type="button"
              disabled={disabled || cameraStarting}
              onClick={cameraOpen ? stopCameraStream : openDesktopCamera}
              className="inline-flex min-h-11 items-center cursor-pointer text-sm font-medium text-accent hover:underline disabled:opacity-60"
            >
              {cameraStarting ? "Starting camera..." : cameraOpen ? "Close camera" : "Use camera"}
            </button>
          )}
          {cameraError ? (
            <p role="status" className="mx-auto mt-2 max-w-md text-xs text-muted">
              {cameraError}
            </p>
          ) : null}
          {cameraOpen ? (
            <div className="mx-auto mt-4 max-w-md space-y-3 rounded-2xl border border-line bg-paper p-4">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full rounded-xl bg-black object-cover"
              />
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={captureCameraPhoto} className="btn-primary">
                  Capture photo
                </button>
                <button type="button" onClick={stopCameraStream} className="btn-ghost">
                  Cancel
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {dragging ? "Drop images to add them." : ""}
      </p>
    </div>
  );
}

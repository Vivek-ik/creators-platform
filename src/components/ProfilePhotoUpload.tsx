import { useRef, useState } from "react";
import { UserRound, Image as ImageIcon, AlertTriangle } from "lucide-react";

type ProfilePhotoUploadProps = {
  value: string | null;
  onChange: (image: string | null) => void;
  error: string | null;
  setError: (message: string | null) => void;
};

export default function ProfilePhotoUpload({
  value,
  onChange,
  error,
  setError,
}: ProfilePhotoUploadProps) {
  const cropImageRef = useRef<HTMLImageElement>(null);
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Please upload a PNG or JPG image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("This file is too large. Please use a PNG or JPG under 5MB.");
      e.target.value = "";
      return;
    }

    setImageLoaded(false);
    setZoom(1);

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCropImage(reader.result);
      } else {
        setError("Unable to read this image. Please try another file.");
      }
    };

    reader.onerror = () => {
      setError("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const cancelCrop = () => {
    setCropImage(null);
    setZoom(1);
    setImageLoaded(false);
  };

  const saveCroppedPhoto = async () => {
    const image = cropImageRef.current;

    if (!image || !imageLoaded || uploading) return;

    setUploading(true);

    try {
      const cropSize = 300;

      const baseScale = Math.max(
        cropSize / image.naturalWidth,
        cropSize / image.naturalHeight,
      );

      const sourceSize = cropSize / (baseScale * zoom);
      const sourceX = (image.naturalWidth - sourceSize) / 2;
      const sourceY = (image.naturalHeight - sourceSize) / 2;

      const canvas = document.createElement("canvas");
      canvas.width = cropSize;
      canvas.height = cropSize;

      const context = canvas.getContext("2d");

      if (!context) throw new Error("Canvas unavailable");

      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        cropSize,
        cropSize,
      );

      const result = canvas.toDataURL("image/jpeg", 0.9);

      if (!result || result === "data:,") {
        throw new Error("Image processing failed");
      }

      onChange(result);
      cancelCrop();
    } catch {
      setUploadFailed(true);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      {/* Profile Avatar */}
      <div className="mx-auto mb-6 flex flex-col items-center">
        <label className="relative h-[90px] w-[90px] cursor-pointer">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handlePhotoSelect}
          />

          <div
            className={`grid h-full w-full place-items-center overflow-hidden rounded-full bg-[#dedede] text-[#858585] ${
              error ? "border-2 border-red-500" : ""
            }`}
          >
            {" "}
            {value ? (
              <img
                src={value}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={42} strokeWidth={1.8} />
            )}
          </div>
          {!value && (
            <span className="absolute bottom-0 right-0 grid h-[23px] w-[23px] place-items-center rounded-full border-2 border-white bg-[#292832] text-white">
              <span className="text-base font-semibold leading-none">+</span>
            </span>
          )}
        </label>
        {error && (
          <p
            className="mt-4  flex items-center justify-center gap-0.5 text-center text-xs"
            role="alert"
          >
            <AlertTriangle size={14} className="shrink-0" />
            <span className="text-red-600">{error}</span>
          </p>
        )}

        {value && (
          <label className="mt-3 cursor-pointer text-xs text-[#555] underline underline-offset-2">
            Replace Photo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handlePhotoSelect}
            />
          </label>
        )}
      </div>

      {/* Crop Modal */}
      {cropImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 px-4 backdrop-blur-[5px]">
          <div className="w-full max-w-[440px] rounded-[20px] bg-white px-8 py-7 shadow-2xl">
            <h2 className="text-center text-[22px] font-bold text-[#35343c]">
              Crop your photo
            </h2>

            <p className="mb-5 mt-4 text-center text-xs leading-5 text-[#777]">
              For best results, use a PNG or JPG image at least 300 ×
              <br />
              300px.
            </p>

            {/* Crop Preview */}
            <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-xl bg-gray-100">
              <img
                ref={cropImageRef}
                src={cropImage}
                alt="Crop preview"
                draggable={false}
                onLoad={() => setImageLoaded(true)}
                className="absolute inset-0 h-full w-full select-none object-cover"
                style={{ transform: `scale(${zoom})` }}
              />

              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-[82%] w-[82%] rounded-full border-2 border-white shadow-[0_0_0_999px_rgba(0,0,0,0.25)]" />
              </div>
            </div>

            {/* Zoom Slider */}
            <div className="my-6 flex items-center gap-3">
              <ImageIcon size={17} className="text-gray-500" />

              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="h-1 w-full cursor-pointer accent-[#cfcfcf]"
              />

              <ImageIcon size={22} className="text-gray-500" />
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-2 items-center gap-4">
              <button
                type="button"
                onClick={cancelCrop}
                className="h-12 rounded-lg text-sm font-medium text-[#555] transition hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveCroppedPhoto}
                disabled={!imageLoaded}
                className="h-12 rounded-lg bg-[#19181d] text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
              >
                Save Photo
              </button>
            </div>
          </div>
        </div>
      )}
      {uploadFailed && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 px-4 backdrop-blur-[5px]">
          <div className="w-full max-w-[440px] rounded-[20px] bg-white px-8 py-7 shadow-2xl">
            <h2 className="text-center text-[22px] font-bold text-[#35343c]">
              Upload failed
            </h2>

            <p className="mb-5 mt-4 text-center text-xs text-[#777]">
              Check your connection and try again.
            </p>

            <div className="flex aspect-square items-center justify-center rounded-xl bg-[#f1f0ed]">
              <div className="flex flex-col items-center gap-3 text-[#35343c]">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-white">
                  <AlertTriangle size="26px" />
                </span>
                <span className="text-sm">Upload failed</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setUploadFailed(false)}
                className="h-12 rounded-lg text-sm text-[#555] hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  setUploadFailed(false);
                  saveCroppedPhoto();
                }}
                disabled={uploading}
                className="h-12 rounded-lg bg-[#19181d] text-sm text-white hover:bg-black disabled:opacity-50"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

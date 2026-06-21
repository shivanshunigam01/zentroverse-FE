import { useRef, useState } from "react";
import { ImagePlus, Loader2, Upload, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fileToDataUrl, uploadMedia } from "@/lib/cms/cmsApi";

type Props = {
  label?: string;
  value?: string;
  folder?: string;
  resourceType?: "auto" | "image" | "video";
  accept?: string;
  onChange: (url: string, publicId?: string) => void;
  previewClassName?: string;
};

export const MediaUploadField = ({
  label = "Media",
  value = "",
  folder = "zentroverse",
  resourceType = "auto",
  accept = "image/*,video/*",
  onChange,
  previewClassName = "h-24 w-full object-cover rounded-lg border",
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [manualUrl, setManualUrl] = useState(value);
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const dataUrl = await fileToDataUrl(file);
      const result = await uploadMedia(dataUrl, folder, resourceType);
      onChange(result.url, result.publicId);
      setManualUrl(result.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const isVideo = value.includes("/video/") || value.endsWith(".mp4") || value.endsWith(".webm");

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {value ? (
        isVideo ? (
          <video src={value} controls className={previewClassName} />
        ) : (
          <img src={value} alt="" className={previewClassName} />
        )
      ) : (
        <div className="h-24 rounded-lg border border-dashed flex items-center justify-center text-muted-foreground text-xs">
          {resourceType === "video" ? <Video className="h-5 w-5 mr-2" /> : <ImagePlus className="h-5 w-5 mr-2" />}
          No media yet
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? "Uploading…" : "Upload to Cloudinary"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => { onChange(""); setManualUrl(""); }}>
            Remove
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Or paste image/video URL"
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          className="text-xs"
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            onChange(manualUrl.trim());
          }}
        >
          Use URL
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <p className="text-[10px] text-muted-foreground">Requires Cloudinary env vars on the backend API server.</p>
    </div>
  );
};

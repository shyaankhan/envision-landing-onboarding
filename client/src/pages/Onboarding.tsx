import { useState, useEffect, useCallback } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";

const LOCAL_STORAGE_KEY = "envision_onboarding_draft";
import {
  Plus,
  Trash2,
  Upload,
  X,
  Check,
  ChevronRight,
  MapPin,
  Building2,
  Image,
  Pencil,
  Users,
  Eye,
  FileImage,
  Sparkles,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const formSchema = z.object({
  venueName: z.string().min(1, "Venue name is required"),
  venueLocation: z.string().min(1, "Location is required"),
  logoUrl: z.string().optional(),
  coverPhotoUrl: z.string().optional(),
  brandColor: z.string().optional().default("#1a1a1a"),
  spaces: z
    .array(
      z.object({
        name: z.string().min(1, "Space name is required"),
        description: z.string().optional(),
        maxCapacity: z.number().min(1).optional(),
        imageUrl: z.string().optional(),
        scenes: z
          .array(
            z.object({
              name: z.string().min(1, "Scene name is required"),
              description: z.string().optional(),
              floorplanUrls: z.array(z.string()).optional(),
            }),
          )
          .optional()
          .default([]),
      }),
    )
    .min(1, "At least one space is required"),
});

type FormData = z.infer<typeof formSchema>;

function LogoUpload({
  onUpload,
  currentUrl,
}: {
  onUpload: (url: string) => void;
  currentUrl?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setPreview(data.url);
      onUpload(data.url);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {preview ? (
        <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200">
          <img
            src={preview}
            alt="Logo"
            className="w-full h-full object-contain p-2"
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setPreview(null);
              onUpload("");
            }}
            className="absolute top-1 right-1 p-1 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
          >
            <X className="w-3 h-3 text-neutral-600" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-neutral-400 transition-colors bg-neutral-50/50">
          <input
            type="file"
            className="hidden"
            onChange={handleUpload}
            accept="image/*,.svg,image/svg+xml,.png,.jpg,.jpeg,.webp"
            disabled={uploading}
          />
          <div className="flex flex-col items-center gap-1 text-neutral-400">
            <Upload className="w-5 h-5" />
            <span className="text-xs">{uploading ? "..." : "Logo"}</span>
          </div>
        </label>
      )}
      <p className="text-xs text-neutral-500">PNG / JPG / WebP / SVG</p>
    </div>
  );
}

function CoverPhotoUpload({
  onUpload,
  currentUrl,
}: {
  onUpload: (url: string) => void;
  currentUrl?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setPreview(data.url);
      onUpload(data.url);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {preview ? (
        <div className="relative w-32 h-48 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200">
          <img
            src={preview}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setPreview(null);
              onUpload("");
            }}
            className="absolute top-2 right-2 p-1 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
          >
            <X className="w-3 h-3 text-neutral-600" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-32 h-48 border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-neutral-400 transition-colors bg-neutral-50/50">
          <input
            type="file"
            className="hidden"
            onChange={handleUpload}
            accept="image/*"
            disabled={uploading}
          />
          <div className="flex flex-col items-center gap-1 text-neutral-400">
            <Image className="w-6 h-6" />
            <span className="text-xs text-center px-2">
              {uploading ? "..." : "Cover Photo"}
            </span>
          </div>
        </label>
      )}
      <p className="text-xs text-neutral-500">JPG / PNG / WebP</p>
    </div>
  );
}

function LandingPagePreview({
  venueName,
  logoUrl,
  coverPhotoUrl,
  brandColor,
  onClose,
}: {
  venueName: string;
  logoUrl?: string;
  coverPhotoUrl?: string;
  brandColor: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl overflow-hidden shadow-2xl w-full max-w-5xl max-h-[90vh] sm:h-[800px] flex flex-col sm:flex-row mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 bg-[#f8f7f5] order-2 sm:order-1">
          {logoUrl && (
            <img
              src={logoUrl}
              alt="Logo"
              className="w-12 sm:w-16 h-12 sm:h-16 object-contain mb-4 sm:mb-6"
            />
          )}
          <h1
            className="text-xl sm:text-3xl text-center text-neutral-800 max-w-lg"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 600,
            }}
          >
            Bring your dream event to life at{" "}
            <span className="underline decoration-1 underline-offset-4">
              {venueName || "Your Venue"}
            </span>
          </h1>
          <button
            type="button"
            className="mt-6 sm:mt-8 px-5 sm:px-6 py-2 sm:py-2.5 text-white text-sm font-medium rounded cursor-default"
            style={{ backgroundColor: brandColor }}
          >
            Create Your Vision
          </button>
        </div>
        <div className="w-full sm:w-1/3 h-48 sm:h-auto bg-neutral-200 relative order-1 sm:order-2 flex-shrink-0">
          {coverPhotoUrl ? (
            <img
              src={coverPhotoUrl}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-400">
              <Image className="w-12 sm:w-16 h-12 sm:h-16" />
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors z-10"
        >
          <X className="w-5 h-5 text-neutral-600" />
        </button>
      </div>
    </div>
  );
}

function FileUpload({
  onUpload,
  multiple = false,
  accept = "image/*",
  hint,
  currentUrl,
}: {
  onUpload: (urls: string[]) => void;
  multiple?: boolean;
  accept?: string;
  hint?: string;
  currentUrl?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    setUploading(true);
    try {
      if (multiple) {
        const formData = new FormData();
        Array.from(files).forEach((file) => formData.append("files", file));
        const res = await fetch("/api/upload-multiple", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        onUpload(data.files.map((f: { url: string }) => f.url));
      } else {
        const formData = new FormData();
        formData.append("file", files[0]);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        setPreview(data.url);
        onUpload([data.url]);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {preview && !multiple ? (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-neutral-100">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setPreview(null);
              onUpload([]);
            }}
            className="absolute top-3 right-3 p-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
          >
            <X className="w-4 h-4 text-neutral-600" />
          </button>
          <label className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm hover:bg-white transition-colors cursor-pointer text-sm text-neutral-700 flex items-center gap-1.5">
            <Upload className="w-4 h-4" />
            Replace
            <input
              type="file"
              className="hidden"
              onChange={handleUpload}
              accept={accept}
              disabled={uploading}
            />
          </label>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-neutral-400 transition-colors bg-neutral-50/50">
          <input
            type="file"
            className="hidden"
            onChange={handleUpload}
            multiple={multiple}
            accept={accept}
            disabled={uploading}
          />
          <div className="flex flex-col items-center gap-2 text-neutral-500">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center">
              <Upload className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium">
              {uploading ? "Uploading..." : "Click to upload image"}
            </span>
            <span className="text-xs text-neutral-400">JPG, PNG or WebP</span>
          </div>
        </label>
      )}
      {hint && !preview && <p className="text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

function SpaceCardStep2({
  index,
  register,
  remove,
  errors,
  setValue,
  watch,
  isNew = false,
}: {
  index: number;
  register: any;
  remove: () => void;
  errors: any;
  setValue: any;
  watch: any;
  isNew?: boolean;
}) {
  const imageUrl = watch(`spaces.${index}.imageUrl`);
  const spaceName = watch(`spaces.${index}.name`);
  const spaceDescription = watch(`spaces.${index}.description`);
  const maxCapacity = watch(`spaces.${index}.maxCapacity`);

  const isIncomplete = !spaceName || spaceName.trim().length === 0;
  const [isEditing, setIsEditing] = useState(isNew || isIncomplete);

  useEffect(() => {
    if (isIncomplete && !isEditing) {
      setIsEditing(true);
    }
  }, [isIncomplete, isEditing]);

  const canFinish = spaceName && spaceName.trim().length > 0;

  if (!isEditing) {
    return (
      <Card className="overflow-hidden bg-white border border-neutral-200 p-3">
        <div className="flex items-center gap-3">
          {imageUrl ? (
            <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden">
              <img
                src={imageUrl}
                alt={spaceName}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-16 h-16 flex-shrink-0 bg-neutral-100 rounded-lg flex items-center justify-center">
              <Image className="w-6 h-6 text-neutral-300" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-medium text-neutral-900">
                  {spaceName || `Space ${index + 1}`}
                </h3>
                {maxCapacity && (
                  <span className="flex items-center gap-1 text-sm text-neutral-500 mt-0.5">
                    <Users className="w-3.5 h-3.5" />
                    {maxCapacity} guests
                  </span>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 hover:bg-neutral-100 rounded transition-colors"
                >
                  <Pencil className="w-4 h-4 text-neutral-400" />
                </button>
                <button
                  type="button"
                  onClick={remove}
                  className="p-1.5 hover:bg-neutral-100 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-neutral-400" />
                </button>
              </div>
            </div>
            {spaceDescription && (
              <p className="text-sm text-neutral-500 mt-2 break-words">
                {spaceDescription}
              </p>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 sm:p-6 space-y-4 sm:space-y-5 bg-neutral-50/50 border-2 border-neutral-200">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center text-sm font-medium">
            {index + 1}
          </div>
          <span className="font-medium text-neutral-900">
            {spaceName || `New Space`}
          </span>
        </div>
        <button
          type="button"
          onClick={remove}
          className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4 text-neutral-400" />
        </button>
      </div>

      <div className="grid gap-4">
        <div>
          <Label className="text-sm text-neutral-600">
            Space Image (Canvas)
          </Label>
          <FileUpload
            onUpload={(urls) =>
              setValue(`spaces.${index}.imageUrl`, urls[0] || "")
            }
            currentUrl={imageUrl}
            hint="Upload a high-quality photo of the empty space. This image becomes your canvas — the angle and everything visible will appear in the final output."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm text-neutral-600">Space Name</Label>
            <Input
              {...register(`spaces.${index}.name`)}
              placeholder="e.g., Grand Ballroom, Garden Terrace"
              className="mt-1"
            />
            {errors?.spaces?.[index]?.name && (
              <p className="text-xs text-red-500 mt-1">
                {errors.spaces[index].name.message}
              </p>
            )}
          </div>

          <div>
            <Label className="text-sm text-neutral-600">Maximum Capacity</Label>
            <Input
              type="number"
              {...register(`spaces.${index}.maxCapacity`, {
                valueAsNumber: true,
              })}
              placeholder="e.g., 200"
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <Label className="text-sm text-neutral-600">Space Description</Label>
          <Textarea
            {...register(`spaces.${index}.description`)}
            placeholder="Describe dimensions, unique elements, features..."
            className="mt-1 min-h-[80px]"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="button"
          onClick={() => setIsEditing(false)}
          disabled={!canFinish}
          className="px-6"
        >
          <Check className="w-4 h-4 mr-2" />
          Finish
        </Button>
      </div>
    </Card>
  );
}

function SceneCard({
  spaceIndex,
  sceneIndex,
  register,
  errors,
  remove,
  watch,
  setValue,
  isNew = false,
}: {
  spaceIndex: number;
  sceneIndex: number;
  register: any;
  errors: any;
  remove: () => void;
  watch: any;
  setValue: any;
  isNew?: boolean;
}) {
  const sceneName = watch(`spaces.${spaceIndex}.scenes.${sceneIndex}.name`);
  const sceneDescription = watch(
    `spaces.${spaceIndex}.scenes.${sceneIndex}.description`,
  );
  const existingFloorplans = watch(`spaces.${spaceIndex}.scenes.${sceneIndex}.floorplanUrls`) || [];

  const [isEditing, setIsEditing] = useState(isNew);
  const [floorplans, setFloorplans] = useState<string[]>(existingFloorplans);

  useEffect(() => {
    setValue(`spaces.${spaceIndex}.scenes.${sceneIndex}.floorplanUrls`, floorplans);
  }, [floorplans, setValue, spaceIndex, sceneIndex]);

  const canFinish = sceneName && sceneName.trim().length > 0;

  const handleFloorplanUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;
    if (!files?.length) return;
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setFloorplans((prev) => [...prev, data.url]);
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  if (!isEditing) {
    return (
      <div className="flex items-center gap-3 p-3 bg-white border border-neutral-200 rounded-lg">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-neutral-900 truncate">
              {sceneName}
            </span>
            {floorplans.length > 0 && (
              <div className="flex items-center gap-1 text-neutral-400">
                <span className="text-xs">
                  {floorplans.length} floorplan
                  {floorplans.length === 1 ? " " : "s "} uploaded
                </span>
              </div>
            )}
          </div>
          {sceneDescription && (
            <p className="text-sm text-neutral-500 truncate mt-0.5">
              {sceneDescription}
            </p>
          )}
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1.5 hover:bg-neutral-100 rounded transition-colors"
          >
            <Pencil className="w-4 h-4 text-neutral-400" />
          </button>
          <button
            type="button"
            onClick={remove}
            className="p-1.5 hover:bg-neutral-100 rounded transition-colors"
          >
            <Trash2 className="w-4 h-4 text-neutral-400" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-neutral-50 border-2 border-neutral-200 rounded-lg space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-700">
          {sceneName || `New Scene`}
        </span>
        <button
          type="button"
          onClick={remove}
          className="p-1 hover:bg-neutral-100 rounded"
        >
          <Trash2 className="w-4 h-4 text-neutral-400" />
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <Label className="text-sm text-neutral-600">Scene Name</Label>
          <Input
            {...register(`spaces.${spaceIndex}.scenes.${sceneIndex}.name`)}
            placeholder="e.g., Gala Dinner, Cocktail Reception"
            className="mt-1"
          />
          {errors?.spaces?.[spaceIndex]?.scenes?.[sceneIndex]?.name && (
            <p className="text-xs text-red-500 mt-1">
              {errors.spaces[spaceIndex].scenes[sceneIndex].name.message}
            </p>
          )}
        </div>

        <div>
          <Label className="text-sm text-neutral-600">Scene Description</Label>
          <Textarea
            {...register(
              `spaces.${spaceIndex}.scenes.${sceneIndex}.description`,
            )}
            placeholder="Describe how this scene setup should look..."
            className="mt-1 min-h-[60px]"
          />
        </div>

        <div>
          <Label className="text-sm text-neutral-600">
            Floorplans (Optional)
          </Label>
          <p className="text-xs text-neutral-500 mt-0.5">
            JPG, PNG, WebP, or PDF
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {floorplans.map((url, i) => {
              const isPdf = url.toLowerCase().endsWith('.pdf') || url.includes('application/pdf');
              return (
                <div key={i} className="relative w-20 h-20">
                  {isPdf ? (
                    <div className="w-full h-full rounded border border-neutral-200 bg-neutral-50 flex flex-col items-center justify-center">
                      <FileText className="w-6 h-6 text-red-500" />
                      <span className="text-[10px] text-neutral-500 mt-1">PDF</span>
                    </div>
                  ) : (
                    <img
                      src={url}
                      alt={`Floorplan ${i + 1}`}
                      className="w-full h-full object-cover rounded border border-neutral-200"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setFloorplans((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="absolute -top-1 -right-1 p-0.5 bg-white rounded-full shadow-sm border border-neutral-200"
                  >
                    <X className="w-2.5 h-2.5 text-neutral-500" />
                  </button>
                </div>
              );
            })}
            <label className="w-20 h-20 border border-dashed border-neutral-300 rounded flex items-center justify-center cursor-pointer hover:border-neutral-400 transition-colors">
              <input
                type="file"
                className="hidden"
                onChange={handleFloorplanUpload}
                accept="image/*,application/pdf"
              />
              <Plus className="w-4 h-4 text-neutral-400" />
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="button"
          size="sm"
          onClick={() => setIsEditing(false)}
          disabled={!canFinish}
        >
          <Check className="w-3.5 h-3.5 mr-1.5" />
          Finish
        </Button>
      </div>
    </div>
  );
}

function SpaceScenesCard({
  spaceIndex,
  spaceName,
  spaceImage,
  control,
  register,
  errors,
  watch,
  setValue,
}: {
  spaceIndex: number;
  spaceName: string;
  spaceImage?: string;
  control: any;
  register: any;
  errors: any;
  watch: any;
  setValue: any;
}) {
  const {
    fields: sceneFields,
    append: appendScene,
    remove: removeScene,
  } = useFieldArray({
    control,
    name: `spaces.${spaceIndex}.scenes`,
  });

  const [newSceneIndices, setNewSceneIndices] = useState<Set<number>>(
    new Set(),
  );

  return (
    <Card className="p-4 space-y-4 bg-white border border-neutral-200">
      <div className="flex items-center gap-3">
        {spaceImage ? (
          <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-200">
            <img
              src={spaceImage}
              alt={spaceName}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center flex-shrink-0">
            <Image className="w-5 h-5 text-neutral-400" />
          </div>
        )}
        <div>
          <h3 className="font-medium text-neutral-900">
            {spaceName || `Space ${spaceIndex + 1}`}
          </h3>
          <p className="text-xs text-neutral-500">
            Add scene setups for this space
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {sceneFields.length === 0 && (
          <p className="text-sm text-neutral-500 py-4 text-center border border-dashed border-neutral-200 rounded-lg">
            No scenes yet
          </p>
        )}

        {sceneFields.map((field, sceneIndex) => (
          <SceneCard
            key={field.id}
            spaceIndex={spaceIndex}
            sceneIndex={sceneIndex}
            register={register}
            errors={errors}
            remove={() => {
              removeScene(sceneIndex);
              setNewSceneIndices((prev) => {
                const next = new Set<number>();
                prev.forEach((i) => {
                  if (i < sceneIndex) next.add(i);
                  else if (i > sceneIndex) next.add(i - 1);
                });
                return next;
              });
            }}
            watch={watch}
            setValue={setValue}
            isNew={newSceneIndices.has(sceneIndex)}
          />
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const newIndex = sceneFields.length;
            appendScene({ name: "", description: "", floorplanUrls: [] });
            setNewSceneIndices((prev) => new Set(prev).add(newIndex));
          }}
          className="w-full"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Scene
        </Button>
      </div>
    </Card>
  );
}

export default function Onboarding() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [newSpaceIndices, setNewSpaceIndices] = useState<Set<number>>(
    new Set([0]),
  );
  const [showPreview, setShowPreview] = useState(false);
  const [venueId, setVenueId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasLoadedFromStorage, setHasLoadedFromStorage] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      venueName: "",
      venueLocation: "",
      logoUrl: "",
      coverPhotoUrl: "",
      brandColor: "#1a1a1a",
      spaces: [
        {
          name: "",
          description: "",
          maxCapacity: undefined,
          imageUrl: "",
          scenes: [],
        },
      ],
    },
  });

  useEffect(() => {
    const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.formData) {
          form.reset(parsed.formData);
          setNewSpaceIndices(new Set());
        }
        if (parsed.step) {
          setStep(parsed.step);
        }
        if (parsed.venueId) {
          setVenueId(parsed.venueId);
        }
      } catch (e) {
        console.error("Failed to parse saved draft:", e);
      }
    }
    setHasLoadedFromStorage(true);
  }, []);

  const saveToLocalStorage = useCallback(() => {
    const formData = form.getValues();
    const dataToSave = {
      formData,
      step,
      venueId,
      savedAt: Date.now(),
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
  }, [form, step, venueId]);

  useEffect(() => {
    if (!hasLoadedFromStorage) return;
    const subscription = form.watch(() => {
      saveToLocalStorage();
    });
    return () => subscription.unsubscribe();
  }, [form, hasLoadedFromStorage, saveToLocalStorage]);

  useEffect(() => {
    if (hasLoadedFromStorage) {
      saveToLocalStorage();
    }
  }, [step, venueId, hasLoadedFromStorage, saveToLocalStorage]);

  const clearLocalStorage = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    trigger,
    setValue,
    watch,
    reset,
  } = form;

  const {
    fields: spaceFields,
    append: appendSpace,
    remove: removeSpace,
  } = useFieldArray({
    control,
    name: "spaces",
  });

  const spaces = watch("spaces");
  const venueName = watch("venueName");
  const venueLocation = watch("venueLocation");
  const logoUrl = watch("logoUrl");
  const coverPhotoUrl = watch("coverPhotoUrl");
  const brandColor = watch("brandColor") || "#1a1a1a";

  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (!venueId) throw new Error("Venue ID is required");
      const res = await fetch("/api/venues/onboard/step3", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueId,
          spaces: data.spaces.map((space) => ({
            name: space.name,
            description: space.description || undefined,
            maxCapacity: space.maxCapacity || undefined,
            imageUrl: space.imageUrl || undefined,
            scenes: (space.scenes || []).map((scene) => ({
              name: scene.name,
              description: scene.description || undefined,
              floorplanUrls: scene.floorplanUrls || [],
            })),
          })),
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      return res.json();
    },
    onSuccess: () => {
      clearLocalStorage();
      setSubmitted(true);
      toast({
        title: "Success!",
        description: "Your venue has been onboarded successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const saveStep1 = async () => {
    const data = form.getValues();
    const res = await fetch("/api/venues/onboard/step1", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        venueId: venueId || undefined,
        venueName: data.venueName,
        venueLocation: data.venueLocation,
        logoUrl: data.logoUrl || undefined,
        coverPhotoUrl: data.coverPhotoUrl || undefined,
        brandColor: data.brandColor || undefined,
      }),
    });
    if (!res.ok) throw new Error("Failed to save");
    const result = await res.json();
    setVenueId(result.venueId);
    return result.venueId;
  };

  const saveStep2 = async (currentVenueId: string) => {
    const data = form.getValues();
    const res = await fetch("/api/venues/onboard/step2", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        venueId: currentVenueId,
        spaces: data.spaces.map((space) => ({
          name: space.name,
          description: space.description || undefined,
          maxCapacity: space.maxCapacity || undefined,
          imageUrl: space.imageUrl || undefined,
        })),
      }),
    });
    if (!res.ok) throw new Error("Failed to save");
    return res.json();
  };

  const nextStep = async () => {
    if (step === 1) {
      const valid = await trigger(["venueName", "venueLocation"]);
      if (valid) {
        setIsSaving(true);
        try {
          await saveStep1();
          setStep(2);
        } catch (error) {
          toast({
            title: "Error saving",
            description: "Failed to save your progress. Please try again.",
            variant: "destructive",
          });
        } finally {
          setIsSaving(false);
        }
      }
    } else if (step === 2) {
      const valid = await trigger("spaces");
      if (valid && venueId) {
        setIsSaving(true);
        try {
          await saveStep2(venueId);
          setStep(3);
        } catch (error) {
          toast({
            title: "Error saving",
            description: "Failed to save your progress. Please try again.",
            variant: "destructive",
          });
        } finally {
          setIsSaving(false);
        }
      }
    }
  };

  const onSubmit = (data: FormData) => {
    if (!submitAttempted) {
      return;
    }
    const hasAllScenes = data.spaces.every(
      (space) => space.scenes && space.scenes.length > 0,
    );
    if (!hasAllScenes) {
      toast({
        title: "Missing Scenes",
        description: "Please add at least one scene for each space.",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate(data);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white">
        <nav className="border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/">
                <div className="flex items-center gap-2 cursor-pointer">
                  <Sparkles className="h-6 w-6 text-gray-900" />
                  <span className="text-xl font-semibold text-gray-900">Envision</span>
                </div>
              </Link>
              <div className="flex items-center gap-6">
                <span className="text-sm font-medium text-gray-900">
                  Venue Onboarding
                </span>
              </div>
            </div>
          </div>
        </nav>
        <div className="flex items-center justify-center p-4" style={{ minHeight: 'calc(100vh - 64px)' }}>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-semibold text-neutral-900">
              You're all set!
            </h1>
            <p className="text-neutral-600 max-w-md">
              You're one step closer to having your clients visualize their dream
              events at your space! We will review your details and follow up
              shortly.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <Sparkles className="h-6 w-6 text-gray-900" />
                <span className="text-xl font-semibold text-gray-900">Envision</span>
              </div>
            </Link>
            <div className="flex items-center gap-6">
              <span className="text-sm font-medium text-gray-900">
                Venue Onboarding
              </span>
            </div>
          </div>
        </div>
      </nav>
      {showPreview && (
        <LandingPagePreview
          venueName={venueName}
          logoUrl={logoUrl}
          coverPhotoUrl={coverPhotoUrl}
          brandColor={brandColor}
          onClose={() => setShowPreview(false)}
        />
      )}
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
            Set up your venue
          </h1>
          <p className="text-sm sm:text-base text-neutral-500 mt-2">
            Complete these steps to personalize your AI design experience.
          </p>
        </div>

        <div className="flex items-center mb-10">
          {[
            { num: 1, label: "Details" },
            { num: 2, label: "Spaces" },
            { num: 3, label: "Scenes" },
          ].map((s, i) => (
            <div key={s.num} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    step >= s.num
                      ? "bg-neutral-900 text-white"
                      : "bg-neutral-100 text-neutral-400"
                  }`}
                >
                  {step > s.num ? <Check className="w-5 h-5" /> : s.num}
                </div>
                <span className={`text-xs mt-2 ${step >= s.num ? "text-neutral-900 font-medium" : "text-neutral-400"}`}>
                  {s.label}
                </span>
              </div>
              {i < 2 && (
                <div
                  className={`flex-1 h-0.5 mx-3 ${step > s.num ? "bg-neutral-900" : "bg-neutral-200"}`}
                />
              )}
            </div>
          ))}
        </div>

        {step > 1 && venueName && (
          <div className="flex items-center justify-between mb-6 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-neutral-500" />
              <span className="font-medium text-neutral-900">{venueName}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                localStorage.removeItem(LOCAL_STORAGE_KEY);
                reset({
                  venueName: "",
                  venueLocation: "",
                  logoUrl: "",
                  coverPhotoUrl: "",
                  brandColor: "#1a1a1a",
                  spaces: [{ name: "", description: "", maxCapacity: undefined, imageUrl: "", scenes: [] }],
                });
                setVenueId(null);
                setNewSpaceIndices(new Set([0]));
                setStep(1);
              }}
              className="text-neutral-500 hover:text-neutral-700"
            >
              Restart
            </Button>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
              e.preventDefault();
            }
          }}
          className="space-y-6"
        >
          {step === 1 && (
            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-medium text-neutral-900 mb-4">
                  Basic Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-neutral-600">
                      Venue Name
                    </Label>
                    <Input
                      {...register("venueName")}
                      placeholder="The Grand Estate"
                      className="mt-1.5"
                    />
                    {errors.venueName && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.venueName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm text-neutral-600">Location</Label>
                    <div className="relative mt-1.5">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <Input
                        {...register("venueLocation")}
                        placeholder="San Francisco, CA"
                        className="pl-10"
                      />
                    </div>
                    {errors.venueLocation && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.venueLocation.message}
                      </p>
                    )}
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-lg font-medium text-neutral-900 mb-4">
                  Branding
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <Label className="text-sm text-neutral-600 mb-2 block">
                      Logo
                    </Label>
                    <LogoUpload
                      onUpload={(url) => setValue("logoUrl", url)}
                      currentUrl={logoUrl}
                    />
                  </div>

                  <div>
                    <Label className="text-sm text-neutral-600 mb-2 block">
                      Cover Photo
                    </Label>
                    <CoverPhotoUpload
                      onUpload={(url) => setValue("coverPhotoUrl", url)}
                      currentUrl={coverPhotoUrl}
                    />
                  </div>

                  <div>
                    <Label className="text-sm text-neutral-600 mb-2 block">
                      Brand Color
                    </Label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={brandColor}
                        onChange={(e) =>
                          setValue("brandColor", e.target.value)
                        }
                        className="w-12 h-12 rounded-lg border border-neutral-200 cursor-pointer"
                      />
                      <Input
                        value={brandColor}
                        onChange={(e) =>
                          setValue("brandColor", e.target.value)
                        }
                        placeholder="#1a1a1a"
                        className="w-24 font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>
              </Card>

              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors flex items-center gap-1.5 mx-auto"
              >
                <Eye className="w-4 h-4" />
                Preview landing page
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-medium text-neutral-900 mb-1">
                  Your Spaces
                </h2>
                <p className="text-sm text-neutral-500 mb-6">
                  Add each event space where clients can host their events
                </p>

              <div className="space-y-4">
                {spaceFields.map((field, index) => (
                  <SpaceCardStep2
                    key={field.id}
                    index={index}
                    register={register}
                    remove={() => {
                      removeSpace(index);
                      setNewSpaceIndices((prev) => {
                        const next = new Set<number>();
                        prev.forEach((i) => {
                          if (i < index) next.add(i);
                          else if (i > index) next.add(i - 1);
                        });
                        return next;
                      });
                    }}
                    errors={errors}
                    setValue={setValue}
                    watch={watch}
                    isNew={newSpaceIndices.has(index)}
                  />
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    const newIndex = spaceFields.length;
                    appendSpace({
                      name: "",
                      description: "",
                      maxCapacity: undefined,
                      imageUrl: "",
                      scenes: [],
                    });
                    setNewSpaceIndices((prev) => new Set(prev).add(newIndex));
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Another Space
                </Button>
              </div>
              </Card>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-medium text-neutral-900 mb-1">
                  Scenes for Each Space
                </h2>
                <p className="text-sm text-neutral-500 mb-6">
                  Define the different setup styles available in each space
                </p>

                <div className="space-y-6">
                  {spaces.map((space, index) => (
                    <SpaceScenesCard
                      key={index}
                      spaceIndex={index}
                      spaceName={space.name}
                      spaceImage={space.imageUrl}
                      control={control}
                      register={register}
                      errors={errors}
                      watch={watch}
                      setValue={setValue}
                    />
                  ))}
                </div>
              </Card>
            </div>
          )}

          <div className="flex justify-between pt-4 border-t border-neutral-100">
            {step > 1 ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(step - 1)}
              >
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <Button type="button" onClick={nextStep} disabled={isSaving}>
                {isSaving ? "Saving..." : "Continue"} {!isSaving && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={submitMutation.isPending}
                onClick={() => setSubmitAttempted(true)}
              >
                {submitMutation.isPending
                  ? "Submitting..."
                  : "Complete Onboarding"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

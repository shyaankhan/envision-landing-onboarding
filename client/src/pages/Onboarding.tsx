import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Plus, Trash2, Upload, X, Check, ChevronRight, MapPin, Building2, Image, Pencil, Users, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { venueOnboardingSchema, type VenueOnboardingData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

const formSchema = z.object({
  venueName: z.string().min(1, "Venue name is required"),
  venueLocation: z.string().min(1, "Location is required"),
  logoUrl: z.string().optional(),
  coverPhotoUrl: z.string().optional(),
  brandColor: z.string().optional().default("#1a1a1a"),
  spaces: z.array(z.object({
    name: z.string().min(1, "Space name is required"),
    description: z.string().optional(),
    maxCapacity: z.number().min(1).optional(),
    imageUrl: z.string().optional(),
    scenes: z.array(z.object({
      name: z.string().min(1, "Scene name is required"),
      description: z.string().optional(),
      floorplanUrls: z.array(z.string()).optional(),
    })).optional().default([]),
  })).min(1, "At least one space is required"),
});

type FormData = z.infer<typeof formSchema>;

function LogoUpload({ 
  onUpload, 
  currentUrl 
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
      const res = await fetch("/api/upload", { method: "POST", body: formData });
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
          <img src={preview} alt="Logo" className="w-full h-full object-contain p-2" />
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); setPreview(null); onUpload(""); }}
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
            accept="image/*"
            disabled={uploading}
          />
          <div className="flex flex-col items-center gap-1 text-neutral-400">
            <Upload className="w-5 h-5" />
            <span className="text-xs">{uploading ? "..." : "Logo"}</span>
          </div>
        </label>
      )}
      <p className="text-xs text-neutral-500">Square format</p>
    </div>
  );
}

function CoverPhotoUpload({ 
  onUpload, 
  currentUrl 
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
      const res = await fetch("/api/upload", { method: "POST", body: formData });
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
          <img src={preview} alt="Cover" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); setPreview(null); onUpload(""); }}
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
            <span className="text-xs text-center px-2">{uploading ? "..." : "Cover Photo"}</span>
          </div>
        </label>
      )}
      <p className="text-xs text-neutral-500">Portrait format preferred</p>
    </div>
  );
}

function LandingPagePreview({ 
  venueName, 
  logoUrl, 
  coverPhotoUrl, 
  brandColor,
  onClose 
}: { 
  venueName: string;
  logoUrl?: string;
  coverPhotoUrl?: string;
  brandColor: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl overflow-hidden shadow-2xl w-full max-w-5xl h-[600px] flex" onClick={e => e.stopPropagation()}>
        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-[#f8f7f5]" style={{ width: '66.67%' }}>
          {logoUrl && (
            <img src={logoUrl} alt="Logo" className="w-24 h-24 object-contain mb-6" />
          )}
          <h1 
            className="text-3xl text-center text-neutral-800 max-w-lg"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 600 }}
          >
            Bring your dream wedding to life at{" "}
            <span className="underline decoration-1 underline-offset-4">
              {venueName || "Your Venue"}
            </span>
          </h1>
          <button
            type="button"
            className="mt-8 px-6 py-2.5 text-white text-sm font-medium rounded cursor-default"
            style={{ backgroundColor: brandColor }}
          >
            Create Your Vision
          </button>
        </div>
        <div className="w-1/3 bg-neutral-200 relative">
          {coverPhotoUrl ? (
            <img src={coverPhotoUrl} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-400">
              <Image className="w-16 h-16" />
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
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
  currentUrl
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
        Array.from(files).forEach(file => formData.append("files", file));
        const res = await fetch("/api/upload-multiple", { method: "POST", body: formData });
        const data = await res.json();
        onUpload(data.files.map((f: { url: string }) => f.url));
      } else {
        const formData = new FormData();
        formData.append("file", files[0]);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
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
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); setPreview(null); onUpload([]); }}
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
            <span className="text-sm font-medium">{uploading ? "Uploading..." : "Click to upload image"}</span>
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
  isNew = false
}: { 
  index: number;
  register: any;
  remove: () => void;
  errors: any;
  setValue: any;
  watch: any;
  isNew?: boolean;
}) {
  const [isEditing, setIsEditing] = useState(isNew);
  const imageUrl = watch(`spaces.${index}.imageUrl`);
  const spaceName = watch(`spaces.${index}.name`);
  const spaceDescription = watch(`spaces.${index}.description`);
  const maxCapacity = watch(`spaces.${index}.maxCapacity`);

  const canFinish = spaceName && spaceName.trim().length > 0;

  if (!isEditing) {
    return (
      <Card className="overflow-hidden bg-white border border-neutral-200">
        <div className="relative">
          {imageUrl ? (
            <div className="aspect-video w-full">
              <img src={imageUrl} alt={spaceName} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
          ) : (
            <div className="aspect-video w-full bg-neutral-100 flex items-center justify-center">
              <Image className="w-12 h-12 text-neutral-300" />
            </div>
          )}
          
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-xl font-semibold text-white">{spaceName || `Space ${index + 1}`}</h3>
            {maxCapacity && (
              <div className="flex items-center gap-1 mt-1 text-white/80 text-sm">
                <Users className="w-4 h-4" />
                <span>Up to {maxCapacity} guests</span>
              </div>
            )}
          </div>

          <div className="absolute top-3 right-3 flex gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm hover:bg-white transition-colors"
            >
              <Pencil className="w-4 h-4 text-neutral-600" />
            </button>
            <button
              type="button"
              onClick={remove}
              className="p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm hover:bg-white transition-colors"
            >
              <Trash2 className="w-4 h-4 text-neutral-600" />
            </button>
          </div>
        </div>
        
        {spaceDescription && (
          <div className="p-4 border-t border-neutral-100">
            <p className="text-sm text-neutral-600 line-clamp-2">{spaceDescription}</p>
          </div>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-5 bg-neutral-50/50 border-2 border-neutral-200">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center text-sm font-medium">
            {index + 1}
          </div>
          <span className="font-medium text-neutral-900">
            {spaceName || `New Space`}
          </span>
        </div>
        <button type="button" onClick={remove} className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
          <Trash2 className="w-4 h-4 text-neutral-400" />
        </button>
      </div>

      <div className="grid gap-4">
        <div>
          <Label className="text-sm text-neutral-600">Space Image (Canvas)</Label>
          <FileUpload
            onUpload={(urls) => setValue(`spaces.${index}.imageUrl`, urls[0] || "")}
            currentUrl={imageUrl}
            hint="Upload a high-quality photo of the empty space. This image becomes your canvas — the angle and everything visible will appear in the final output."
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm text-neutral-600">Space Name</Label>
            <Input 
              {...register(`spaces.${index}.name`)}
              placeholder="e.g., Grand Ballroom, Garden Terrace"
              className="mt-1"
            />
            {errors?.spaces?.[index]?.name && (
              <p className="text-xs text-red-500 mt-1">{errors.spaces[index].name.message}</p>
            )}
          </div>
          
          <div>
            <Label className="text-sm text-neutral-600">Maximum Capacity</Label>
            <Input 
              type="number"
              {...register(`spaces.${index}.maxCapacity`, { valueAsNumber: true })}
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

function SpaceScenesCard({ 
  spaceIndex,
  spaceName,
  spaceImage,
  control,
  register,
  errors
}: { 
  spaceIndex: number;
  spaceName: string;
  spaceImage?: string;
  control: any;
  register: any;
  errors: any;
}) {
  const { fields: sceneFields, append: appendScene, remove: removeScene } = useFieldArray({
    control,
    name: `spaces.${spaceIndex}.scenes`
  });

  const [floorplansByScene, setFloorplansByScene] = useState<Record<number, string[]>>({});

  return (
    <Card className="p-6 space-y-5 bg-neutral-50/50">
      <div className="flex items-start gap-4">
        {spaceImage ? (
          <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-200">
            <img src={spaceImage} alt={spaceName} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-20 h-20 rounded-lg bg-neutral-200 flex items-center justify-center flex-shrink-0">
            <Image className="w-8 h-8 text-neutral-400" />
          </div>
        )}
        <div className="flex-1">
          <h3 className="font-medium text-neutral-900 text-lg">{spaceName || `Space ${spaceIndex + 1}`}</h3>
          <p className="text-sm text-neutral-500 mt-1">Add scenes for this space</p>
        </div>
      </div>

      <div className="space-y-3">
        {sceneFields.length === 0 && (
          <p className="text-sm text-neutral-500 py-6 text-center border border-dashed border-neutral-200 rounded-lg">
            No scenes added yet. Add at least one scene for this space.
          </p>
        )}
        
        {sceneFields.map((field, sceneIndex) => (
          <div key={field.id} className="p-4 border border-neutral-200 rounded-lg bg-white space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-700">Scene {sceneIndex + 1}</span>
              <button type="button" onClick={() => removeScene(sceneIndex)} className="p-1 hover:bg-neutral-100 rounded">
                <Trash2 className="w-4 h-4 text-neutral-400" />
              </button>
            </div>
            
            <div className="space-y-3">
              <div>
                <Label className="text-sm text-neutral-600">Scene Name</Label>
                <Input 
                  {...register(`spaces.${spaceIndex}.scenes.${sceneIndex}.name`)}
                  placeholder="e.g., Wedding Ceremony, Cocktail Hour"
                  className="mt-1"
                />
                {errors?.spaces?.[spaceIndex]?.scenes?.[sceneIndex]?.name && (
                  <p className="text-xs text-red-500 mt-1">{errors.spaces[spaceIndex].scenes[sceneIndex].name.message}</p>
                )}
              </div>
              
              <div>
                <Label className="text-sm text-neutral-600">Scene Description</Label>
                <Textarea 
                  {...register(`spaces.${spaceIndex}.scenes.${sceneIndex}.description`)}
                  placeholder="Describe how this scene setup should look..."
                  className="mt-1 min-h-[80px]"
                />
              </div>
              
              <div>
                <Label className="text-sm text-neutral-600">Floorplans (Optional)</Label>
                <FileUpload
                  multiple
                  accept="image/*,application/pdf"
                  onUpload={(urls) => {
                    setFloorplansByScene(prev => ({
                      ...prev,
                      [sceneIndex]: [...(prev[sceneIndex] || []), ...urls]
                    }));
                  }}
                  hint="Upload floorplan images or PDFs"
                />
                {floorplansByScene[sceneIndex]?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {floorplansByScene[sceneIndex].map((url, i) => (
                      <div key={i} className="relative">
                        <img src={url} alt={`Floorplan ${i + 1}`} className="w-16 h-16 object-cover rounded" />
                        <button
                          type="button"
                          onClick={() => setFloorplansByScene(prev => ({
                            ...prev,
                            [sceneIndex]: prev[sceneIndex].filter((_, idx) => idx !== i)
                          }))}
                          className="absolute -top-1 -right-1 p-0.5 bg-white rounded-full shadow-sm"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => appendScene({ name: "", description: "", floorplanUrls: [] })}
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
  const [newSpaceIndices, setNewSpaceIndices] = useState<Set<number>>(new Set([0]));
  const [showPreview, setShowPreview] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      venueName: "",
      venueLocation: "",
      logoUrl: "",
      coverPhotoUrl: "",
      brandColor: "#1a1a1a",
      spaces: [{ name: "", description: "", maxCapacity: undefined, imageUrl: "", scenes: [] }]
    }
  });

  const { register, control, handleSubmit, formState: { errors }, trigger, setValue, watch } = form;

  const { fields: spaceFields, append: appendSpace, remove: removeSpace } = useFieldArray({
    control,
    name: "spaces"
  });

  const spaces = watch("spaces");
  const venueName = watch("venueName");
  const venueLocation = watch("venueLocation");
  const logoUrl = watch("logoUrl");
  const coverPhotoUrl = watch("coverPhotoUrl");
  const brandColor = watch("brandColor") || "#1a1a1a";

  const submitMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload: VenueOnboardingData = {
        venueName: data.venueName,
        venueLocation: data.venueLocation,
        logoUrl: data.logoUrl,
        coverPhotoUrl: data.coverPhotoUrl,
        brandColor: data.brandColor,
        spaces: data.spaces.map(space => ({
          name: space.name,
          description: space.description,
          maxCapacity: space.maxCapacity,
          imageUrl: space.imageUrl,
          scenes: (space.scenes || []).map(scene => ({
            name: scene.name,
            description: scene.description,
            floorplanUrls: scene.floorplanUrls || [],
          }))
        }))
      };
      const res = await apiRequest("POST", "/api/venues/onboard", payload);
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
      toast({ title: "Success!", description: "Your venue has been onboarded successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const nextStep = async () => {
    if (step === 1) {
      const valid = await trigger(["venueName", "venueLocation"]);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await trigger("spaces");
      if (valid) setStep(3);
    }
  };

  const onSubmit = (data: FormData) => {
    const hasAllScenes = data.spaces.every(space => space.scenes && space.scenes.length > 0);
    if (!hasAllScenes) {
      toast({ title: "Missing Scenes", description: "Please add at least one scene for each space.", variant: "destructive" });
      return;
    }
    submitMutation.mutate(data);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            {venueName ? `${venueName} is ready` : "You're all set!"}
          </h1>
          <p className="text-neutral-600 max-w-md">
            Your venue is now configured. Couples will be able to visualize their dream wedding at your beautiful spaces.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {showPreview && (
        <LandingPagePreview
          venueName={venueName}
          logoUrl={logoUrl}
          coverPhotoUrl={coverPhotoUrl}
          brandColor={brandColor}
          onClose={() => setShowPreview(false)}
        />
      )}
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-2 text-sm text-neutral-500 mb-4">
            <Building2 className="w-4 h-4" />
            <span>Venue Onboarding</span>
          </div>
          <h1 className="text-3xl font-semibold text-neutral-900 tracking-tight">
            {venueName ? `Configure ${venueName}` : "Set up your venue"}
          </h1>
          <p className="text-neutral-600 mt-2">
            {venueLocation ? `${venueLocation} — ` : ""}We'll personalize your AI design experience based on your venue's unique spaces and branding.
          </p>
        </div>

        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                step >= s ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-400"
              }`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              {s < 3 && <div className={`w-12 h-0.5 ${step > s ? "bg-neutral-900" : "bg-neutral-200"}`} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-medium text-neutral-900">Venue Details</h2>
                <p className="text-sm text-neutral-500">Basic information and branding for your personalized experience</p>
              </div>

              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-neutral-600">Venue Name</Label>
                    <Input 
                      {...register("venueName")}
                      placeholder="The Grand Estate"
                      className="mt-1"
                    />
                    {errors.venueName && <p className="text-xs text-red-500 mt-1">{errors.venueName.message}</p>}
                  </div>

                  <div>
                    <Label className="text-sm text-neutral-600">Location</Label>
                    <div className="relative mt-1">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <Input 
                        {...register("venueLocation")}
                        placeholder="San Francisco, CA"
                        className="pl-10"
                      />
                    </div>
                    {errors.venueLocation && <p className="text-xs text-red-500 mt-1">{errors.venueLocation.message}</p>}
                  </div>
                </div>

                <div className="border-t border-neutral-100 pt-6">
                  <p className="text-sm font-medium text-neutral-700 mb-4">Branding</p>
                  
                  <div className="flex gap-8">
                    <div>
                      <Label className="text-sm text-neutral-600 mb-2 block">Logo</Label>
                      <LogoUpload
                        onUpload={(url) => setValue("logoUrl", url)}
                        currentUrl={logoUrl}
                      />
                    </div>

                    <div>
                      <Label className="text-sm text-neutral-600 mb-2 block">Cover Photo</Label>
                      <CoverPhotoUpload
                        onUpload={(url) => setValue("coverPhotoUrl", url)}
                        currentUrl={coverPhotoUrl}
                      />
                    </div>

                    <div className="flex-1">
                      <Label className="text-sm text-neutral-600 mb-2 block">Brand Color</Label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={brandColor}
                          onChange={(e) => setValue("brandColor", e.target.value)}
                          className="w-12 h-12 rounded-lg border border-neutral-200 cursor-pointer"
                        />
                        <Input
                          value={brandColor}
                          onChange={(e) => setValue("brandColor", e.target.value)}
                          placeholder="#1a1a1a"
                          className="w-28 font-mono text-sm"
                        />
                      </div>
                      <p className="text-xs text-neutral-500 mt-2">Used for buttons on your landing page</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-neutral-100 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPreview(true)}
                    className="w-full"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Preview Landing Page
                  </Button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-medium text-neutral-900">
                  {venueName ? `Spaces at ${venueName}` : "Your Spaces"}
                </h2>
                <p className="text-sm text-neutral-500">Add each event space where couples can host their celebration</p>
              </div>

              <div className="space-y-4">
                {spaceFields.map((field, index) => (
                  <SpaceCardStep2
                    key={field.id}
                    index={index}
                    register={register}
                    remove={() => {
                      removeSpace(index);
                      setNewSpaceIndices(prev => {
                        const next = new Set<number>();
                        prev.forEach(i => {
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
                    appendSpace({ name: "", description: "", maxCapacity: undefined, imageUrl: "", scenes: [] });
                    setNewSpaceIndices(prev => new Set(prev).add(newIndex));
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Another Space
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-medium text-neutral-900">
                  {venueName ? `Design Options for ${venueName}` : "Scenes for Each Space"}
                </h2>
                <p className="text-sm text-neutral-500">Define the different setup styles available in each space</p>
              </div>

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
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4 border-t border-neutral-100">
            {step > 1 ? (
              <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <Button type="button" onClick={nextStep}>
                Continue <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? "Submitting..." : "Complete Onboarding"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

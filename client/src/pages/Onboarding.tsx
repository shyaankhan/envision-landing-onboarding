import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Plus, Trash2, Upload, X, Check, ChevronRight, MapPin, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { venueOnboardingSchema, type VenueOnboardingData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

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
      <label className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-neutral-400 transition-colors bg-neutral-50/50">
        <input
          type="file"
          className="hidden"
          onChange={handleUpload}
          multiple={multiple}
          accept={accept}
          disabled={uploading}
        />
        {preview && !multiple ? (
          <div className="relative w-full h-full">
            <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); setPreview(null); onUpload([]); }}
              className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-neutral-100"
            >
              <X className="w-4 h-4 text-neutral-600" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-neutral-500">
            <Upload className="w-6 h-6" />
            <span className="text-sm">{uploading ? "Uploading..." : "Click to upload"}</span>
          </div>
        )}
      </label>
      {hint && <p className="text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

function SceneCard({ 
  index, 
  spaceIndex, 
  control, 
  register, 
  remove,
  errors 
}: { 
  index: number;
  spaceIndex: number;
  control: any;
  register: any;
  remove: () => void;
  errors: any;
}) {
  const [floorplans, setFloorplans] = useState<string[]>([]);

  return (
    <div className="p-4 border border-neutral-200 rounded-lg bg-white space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-700">Scene {index + 1}</span>
        <button type="button" onClick={remove} className="p-1 hover:bg-neutral-100 rounded">
          <Trash2 className="w-4 h-4 text-neutral-400" />
        </button>
      </div>
      
      <div className="space-y-3">
        <div>
          <Label className="text-sm text-neutral-600">Scene Name</Label>
          <Input 
            {...register(`spaces.${spaceIndex}.scenes.${index}.name`)}
            placeholder="e.g., Wedding Ceremony, Cocktail Hour"
            className="mt-1"
          />
          {errors?.spaces?.[spaceIndex]?.scenes?.[index]?.name && (
            <p className="text-xs text-red-500 mt-1">{errors.spaces[spaceIndex].scenes[index].name.message}</p>
          )}
        </div>
        
        <div>
          <Label className="text-sm text-neutral-600">Scene Description</Label>
          <Textarea 
            {...register(`spaces.${spaceIndex}.scenes.${index}.description`)}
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
              setFloorplans(prev => [...prev, ...urls]);
            }}
            hint="Upload floorplan images or PDFs"
          />
          {floorplans.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {floorplans.map((url, i) => (
                <div key={i} className="relative">
                  <img src={url} alt={`Floorplan ${i + 1}`} className="w-16 h-16 object-cover rounded" />
                  <button
                    type="button"
                    onClick={() => setFloorplans(prev => prev.filter((_, idx) => idx !== i))}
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
  );
}

function SpaceCard({ 
  index, 
  control, 
  register, 
  remove,
  errors,
  setValue
}: { 
  index: number;
  control: any;
  register: any;
  remove: () => void;
  errors: any;
  setValue: any;
}) {
  const { fields: sceneFields, append: appendScene, remove: removeScene } = useFieldArray({
    control,
    name: `spaces.${index}.scenes`
  });

  return (
    <Card className="p-6 space-y-5 bg-neutral-50/50">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center text-sm font-medium">
            {index + 1}
          </div>
          <span className="font-medium text-neutral-900">Space Details</span>
        </div>
        <button type="button" onClick={remove} className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
          <Trash2 className="w-4 h-4 text-neutral-400" />
        </button>
      </div>

      <div className="grid gap-4">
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

        <div>
          <Label className="text-sm text-neutral-600">Space Image (Canvas)</Label>
          <FileUpload
            onUpload={(urls) => setValue(`spaces.${index}.imageUrl`, urls[0] || "")}
            hint="Must be high quality, a clear photo of the empty space. Anything in this photo will likely be shown in the output. The camera perspective will be represented in the output since this image will serve as the 'Canvas'."
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-neutral-700">Scenes</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendScene({ name: "", description: "", floorplanUrls: [] })}
            className="text-xs"
          >
            <Plus className="w-3 h-3 mr-1" /> Add Scene
          </Button>
        </div>
        
        {sceneFields.length === 0 && (
          <p className="text-sm text-neutral-500 py-4 text-center border border-dashed border-neutral-200 rounded-lg">
            No scenes added yet. Add at least one scene for this space.
          </p>
        )}
        
        <div className="space-y-3">
          {sceneFields.map((field, sceneIndex) => (
            <SceneCard
              key={field.id}
              index={sceneIndex}
              spaceIndex={index}
              control={control}
              register={register}
              remove={() => removeScene(sceneIndex)}
              errors={errors}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function Onboarding() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<VenueOnboardingData>({
    resolver: zodResolver(venueOnboardingSchema),
    defaultValues: {
      venueName: "",
      venueLocation: "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      spaces: [{ name: "", description: "", maxCapacity: undefined, imageUrl: "", scenes: [{ name: "", description: "", floorplanUrls: [] }] }]
    }
  });

  const { register, control, handleSubmit, formState: { errors }, trigger, setValue } = form;

  const { fields: spaceFields, append: appendSpace, remove: removeSpace } = useFieldArray({
    control,
    name: "spaces"
  });

  const submitMutation = useMutation({
    mutationFn: async (data: VenueOnboardingData) => {
      const res = await apiRequest("POST", "/api/venues/onboard", data);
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
      const valid = await trigger(["contactName", "contactEmail", "contactPhone"]);
      if (valid) setStep(3);
    }
  };

  const onSubmit = (data: VenueOnboardingData) => {
    submitMutation.mutate(data);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-semibold text-neutral-900">You're all set!</h1>
          <p className="text-neutral-600 max-w-md">
            Thank you for completing your venue onboarding. We'll review your information and get your venue set up in our AI design software.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-2 text-sm text-neutral-500 mb-4">
            <Building2 className="w-4 h-4" />
            <span>Venue Onboarding</span>
          </div>
          <h1 className="text-3xl font-semibold text-neutral-900 tracking-tight">
            Welcome to the onboarding
          </h1>
          <p className="text-neutral-600 mt-2">
            Let's get your venue set up. This will only take a few minutes.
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
                <h2 className="text-xl font-medium text-neutral-900">Venue Information</h2>
                <p className="text-sm text-neutral-500">Basic details about your venue</p>
              </div>

              <div className="space-y-4">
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
                      placeholder="123 Wedding Lane, New York, NY"
                      className="pl-10"
                    />
                  </div>
                  {errors.venueLocation && <p className="text-xs text-red-500 mt-1">{errors.venueLocation.message}</p>}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-medium text-neutral-900">Contact Details</h2>
                <p className="text-sm text-neutral-500">Who should we reach out to?</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm text-neutral-600">Contact Name</Label>
                  <Input 
                    {...register("contactName")}
                    placeholder="Jane Smith"
                    className="mt-1"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-neutral-600">Email</Label>
                    <Input 
                      type="email"
                      {...register("contactEmail")}
                      placeholder="jane@venue.com"
                      className="mt-1"
                    />
                    {errors.contactEmail && <p className="text-xs text-red-500 mt-1">{errors.contactEmail.message}</p>}
                  </div>

                  <div>
                    <Label className="text-sm text-neutral-600">Phone</Label>
                    <Input 
                      type="tel"
                      {...register("contactPhone")}
                      placeholder="(555) 123-4567"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-medium text-neutral-900">Spaces & Scenes</h2>
                <p className="text-sm text-neutral-500">Add your venue's spaces and their possible setups</p>
              </div>

              <div className="space-y-4">
                {spaceFields.map((field, index) => (
                  <SpaceCard
                    key={field.id}
                    index={index}
                    control={control}
                    register={register}
                    remove={() => removeSpace(index)}
                    errors={errors}
                    setValue={setValue}
                  />
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => appendSpace({ name: "", description: "", maxCapacity: undefined, imageUrl: "", scenes: [{ name: "", description: "", floorplanUrls: [] }] })}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Another Space
                </Button>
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


import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { cn } from "@/lib/utils";
function ImageUploadField({
  errors,
  control,
  fileInputRef,
  imagePreview,
  setImagePreview,
  isEditing,setValue
}) {

  const handleFileChange = (e, fieldOnChange) => {
    const file = e.target.files?.[0];
    if (file) {
      fieldOnChange(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDrop = (e, fieldOnChange) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      fieldOnChange(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };
  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  return (

    <div className="col-span-2 flex items-center justify-between   w-[55%]">
      <Label className="lg:min-w-[160px] capitalize">Image:</Label>
      <Controller
        name="image"
        control={control}
        render={({ field }) => (
          <>
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-10 text-center cursor-pointer hover:border-blue-500 transition relative flex-1 mr-3",
                isEditing && "opacity-50 pointer-events-none"
              )}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, field.onChange)}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mx-auto mb-3 h-8 w-8 text-gray-400" />
              <p className="text-sm text-gray-600">
                Drop your image here or <span className="text-blue-600 underline">browse</span>
              </p>
              <Input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e, field.onChange)}
                disabled={isEditing}
              />
            </div>

            {imagePreview && (
              <div className=" relative w-fit">
                <Image
                  src={imagePreview}
                  alt="Preview"
                  width={150}
                  height={150}
                  className="w-40 h-40 object-cover rounded-md border"
                />
                {/* {!isEditing && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="absolute top-1 right-1 rounded-full hover:bg-red-100"
                    onClick={() => {
                      handleRemoveImage?.();
                      field.onChange(null);
                    }}
                  >
                    <X className="h-5 w-5 text-red-500" />
                  </Button>
                )} */}
              </div>
            )}
            {errors.image && (
              <span className="text-red-500 text-sm mt-1">{errors.image.message}</span>
            )}
          </>
        )}
      />
    </div>
  );
}

export default ImageUploadField;

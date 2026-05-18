"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminSchema } from "./adminschema";
import Card from "@/components/ui/card-snippet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import Select from "react-select";
import { useThemeColor } from "@/hooks/useThemeColor";
import { selectStyles } from "@/lib/utils";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";
import { ROLE_OPTIONS } from "../../admins/components/mockadmins";
import { NameFields, StatusFields, SubmitButton } from "@/app/[lang]/components/FormFields";
import TextInputField from "@/app/[lang]/components/FormFields/textInputField";
import RoleSelectField from "./components/roleSelectField";
function CreateAdmin() {
  const { theme, color } = useThemeColor();
  const router = useRouter();
  const { lang } = useParams();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(adminSchema),
    defaultValues: {
      status: 1,
      role: "",
    },
  });

  const status = watch("status");

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
      };

      console.log("Create admin payload:", payload);

      // TODO API

      toast.success("Admin created successfully");

      reset();

      router.push(`/${lang}/dashboard/admins`);
    } catch (err) {
      toast.error("Something went wrong");
    }
  };

  return (
    <Card>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-[50%] flex flex-col gap-4"
      >
        <NameFields
          register={register}
          errors={errors}
          labelEn="Name En"
          labelAr="Name AR"
          maxLength={20}
          created={true}

        />
        {/* Email */}
        <div className="flex items-center justify-between mb-2 gap-2">
          <TextInputField
            register={register}
            errors={errors}
            name="email"
            label="Email"
            type="email"
            placeholder="Admin email"
            created={true}
          />

          <TextInputField
            register={register}
            errors={errors}
            name="password"
            label="Password"
            type="password"
            placeholder="Password"
            created={true}
          />

        </div>


        {/* Role */}
        <RoleSelectField
          control={control}
          errors={errors}
          roleOptions={ROLE_OPTIONS}
          name="role"
          label="Role:"
          isEditing={false}
        />

        {/* Status */}
        <div className="flex items-center gap-3 pt-2">

          <StatusFields control={control} register={register} name="status" label="status" />
        </div>

        {/* <SubmitButton label="Add Admin" isEditing={false} loading={loading} /> */}
        <SubmitButton label="Add Admin" isEditing={false} />
      </form>
    </Card >
  );
}

export default CreateAdmin;
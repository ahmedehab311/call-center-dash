"use client";

import { useParams } from "next/navigation";
import Card from "@/components/ui/card-snippet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminSchema } from "./adminschema";
import { useAuth } from "@/provider/TokenContext";
import { useSubdomin } from "@/provider/SubdomainContext";
import useCreateResource from "@/hooks/useCreateResource";
import { SubmitButton, StatusFields } from "../../../components/FormFields";
import { ROLE_OPTIONS } from "../../admins/components/mockadmins";
export default function CreateAdmin() {
  const { lang } = useParams();
  const { token } = useAuth();
  const { apiBaseUrl } = useSubdomin();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(adminSchema),
    defaultValues: {
      status: 1,
      role: "admin",
    },
  });

  const { submit, loading } = useCreateResource({
    resource: "admins",
    redirectTo: `/${lang}/dashboard/admins`,
    reset: reset,
    transformPayload: (data) => {
      const cleanedData = Object.fromEntries(
        Object.entries(data).filter(
          ([_, value]) => value !== null && value !== undefined && value !== ""
        )
      );
      return cleanedData;
    },
  });

  return (
    <Card>
      <form onSubmit={handleSubmit(submit)} className="w-[50%] space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Full Name
          </label>
          <input
            {...register("name")}
            placeholder="Enter admin name"
            className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            {...register("email")}
            placeholder="admin@company.com"
            className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Password
          </label>
          <input
            type="password"
            {...register("password")}
            placeholder="Min 8 characters"
            className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
          />
          {errors.password && (
            <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Role
          </label>
          <select
            {...register("role")}
            className="w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700 bg-white dark:bg-gray-900"
          >
            {ROLE_OPTIONS.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <StatusFields
          control={control}
          register={register}
          name="status"
          label="Status"
        />

        <SubmitButton
          label="Add Admin"
          isEditing={false}
          loading={loading}
        />
      </form>
    </Card>
  );
}
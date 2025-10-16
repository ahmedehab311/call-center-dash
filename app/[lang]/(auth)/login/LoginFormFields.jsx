// LoginFormFields.jsx
"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FaSpinner } from "react-icons/fa";
import { Icon } from "@iconify/react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getSubdomain } from "@/api/BaseUrl";

export default function LoginFormFields({
    onSubmit,
    register,
    errors,
    passwordType,
    togglePasswordType,
    isLoadings,
    isDesktop2xl,
    trans,
    language,
    loadingSystemRole, isPageReady, subdomain
}) {
    return (
        <form onSubmit={onSubmit} className="mt-4 xl:mt-7">
            <div className="relative">
                <Label
                    htmlFor="email"
                    className="mb-2 font-medium text-default-600"
                >
                    Email
                </Label>

                <Input
                    {...register("email", {
                        required: "Email is required",
                        pattern: {
                            value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                            message: "Invalid email address",
                        },
                    })}
                    type="email"
                    id="email"
                    className={cn("peer", {
                        "border-destructive": errors.email,
                    })}
                    size={!isDesktop2xl ? "xl" : "lg"}
                    placeholder=""
                />
            </div>
            {errors.email && (
                <div className=" text-destructive mt-2">{errors.email.message}</div>
            )}

            <div className="mt-3.5">
                <Label
                    htmlFor="password"
                    className="mb-2 font-medium text-default-600"
                >
                    Password{" "}
                </Label>
                <div className="relative">

                    <Input
                        {...register("password", {
                            required: "Password is required",
                            minLength: {
                                value: 6,
                                message: "Password must be at least 6 characters",
                            },
                        })}
                        type={passwordType}
                        id="password"
                        className="peer "
                        size={!isDesktop2xl ? "xl" : "lg"}
                        placeholder=" "
                    />

                    <div
                        className="absolute top-1/2 -translate-y-1/2 ltr:right-4 rtl:left-4 cursor-pointer"
                        onClick={togglePasswordType}
                    >
                        {passwordType === "password" ? (
                            <Icon
                                icon="heroicons:eye"
                                className="w-5 h-5 text-default-400"
                            />
                        ) : (
                            <Icon
                                icon="heroicons:eye-slash"
                                className="w-5 h-5 text-default-400"
                            />
                        )}
                    </div>
                </div>
            </div>
            {errors.password && (
                <div className=" text-destructive mt-2">
                    {errors.password.message}
                </div>
            )}

            <div className="mt-5  mb-8 flex flex-wrap gap-2">
                {/* <div className="flex-1 flex  items-center gap-1.5 ">
                <Checkbox
                  size="sm"
                  className="border-default-300 mt-[1px]"
                  id="isRemebered"
                />
                <Label
                  htmlFor="isRemebered"
                  className="text-sm text-default-600 cursor-pointer whitespace-nowrap"
                >
                  Remember me
                </Label>
              </div> */}
                <Link
                    href={`/${language}/forget`}
                    className="flex-none text-sm text-primary"
                >
                    Forget Password?
                </Link>
            </div>
            <Button
                className="w-full"
                disabled={ isLoadings || loadingSystemRole}
                size={!isDesktop2xl ? "lg" : "md"}
            >
                {isLoadings ? (
                    <FaSpinner className="animate-spin" />
                ) : (
                    `${trans?.SignIn || "Sign In"}`
                )}
            </Button>
        </form>
    );
}

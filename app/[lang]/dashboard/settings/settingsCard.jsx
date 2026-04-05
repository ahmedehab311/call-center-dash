"use client";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Select from "react-select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Pencil, X, Save } from "lucide-react";
import Image from "next/image";
import { Textarea } from "@/components/ui/textarea";
import { selectStyles } from "@/lib/utils";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Controller } from "react-hook-form";
/* =========================
   Helpers: value conversions
========================= */
function toBool01(v) {
  return v === "1" || v === 1 || v === true;
}
function fromBool01(v) {
  return v ? "1" : "0";
}

function normalizeTimeHHMMSS(v) {
  if (!v) return "";
  if (/^\d{2}:\d{2}:\d{2}$/.test(v)) return v;
  if (/^\d{2}:\d{2}$/.test(v)) return `${v}:00`;
  return v;
}
function toTimeHHMM(v) {
  if (!v) return "";
  if (/^\d{2}:\d{2}:\d{2}$/.test(v)) return v.slice(0, 5);
  return v;
}

/* =========================
   Zod schema per card
========================= */
function buildCardSchema(fields) {
  const shape = {};

  fields.forEach((f) => {
    if (f.readonly || f.type === "readonly") {
      shape[f.key] = z.any().optional();
      return;
    }
    if (f.type === "image") {
      shape[f.key] = z.any().optional(); // هنvalidate بعدين لو احتجت (typesafe مش مهم دلوقتي)
      shape[`${f.key}__file`] = z.any().optional(); // هنخزن الـ File هنا
      shape[`${f.key}__changed`] = z.boolean().optional();
      return;
    }
    switch (f.type) {
      case "switch01":
        shape[f.key] = z.boolean();
        break;
      case "textarea":
        shape[f.key] = z.string().trim().optional();
        break;
      case "number":
        shape[f.key] = z
          .string()
          .trim()
          .refine((val) => val === "" || !Number.isNaN(Number(val)), {
            message: "Must be a valid number",
          });
        break;

      case "time":
        shape[f.key] = z
          .string()
          .trim()
          .refine((val) => val === "" || /^\d{2}:\d{2}$/.test(val), {
            message: "Time must be HH:mm",
          });
        break;

      case "timeSec":
        shape[f.key] = z
          .string()
          .trim()
          .refine((val) => val === "" || /^\d{2}:\d{2}:\d{2}$/.test(val), {
            message: "Time must be HH:mm:ss",
          });
        break;

      case "select":
      case "text":
      default:
        shape[f.key] = z.string().trim().optional();
        break;
    }
  });

  return z.object(shape);
}

function buildDefaultValues(fields, settingsObj) {
  const defaults = {};
  fields.forEach((f) => {
    const raw = settingsObj?.[f.key];

    if (f.type === "switch01") defaults[f.key] = toBool01(raw);
    else if (f.type === "time") defaults[f.key] = toTimeHHMM(raw);
    else if (f.type === "timeSec") defaults[f.key] = normalizeTimeHHMMSS(raw);
    else if (f.type === "image") {
      defaults[f.key] = raw ?? "";
      defaults[`${f.key}__file`] = null;
      defaults[`${f.key}__changed`] = false;
    }
    else defaults[f.key] = raw ?? "";
  });
  return defaults;
}

function gridColsClass(cols = { base: 1, md: 2, lg: 2 }) {
  const b = cols.base ?? 1;
  const md = cols.md ?? b;
  const lg = cols.lg ?? md;
  return `grid-cols-${b} md:grid-cols-${md} lg:grid-cols-${lg}`;
}
function buildDirtyApiPayload(fields, values, dirtyFields) {
  const payload = {};

  fields.forEach((f) => {
    if (f.readonly || f.type === "readonly") return;

    // image handling
    if (f.type === "image") {
      if (!values[`${f.key}__changed`]) return;

      payload[`${f.key}__file`] = values[`${f.key}__file`] || null;
      payload[`${f.key}__changed`] = true;
      return;
    }

    // لو الحقل مش dirty ما تبعتوش
    if (!dirtyFields?.[f.key]) return;

    const v = values[f.key];

    if (f.type === "switch01") {
      payload[f.key] = fromBool01(v);
      return;
    }

    if (f.type === "time") {
      const s = String(v ?? "").trim();
      if (!s) return;
      payload[f.key] = s;
      return;
    }

    if (f.type === "timeSec") {
      const s = normalizeTimeHHMMSS(String(v ?? "").trim());
      if (!s) return;
      payload[f.key] = s;
      return;
    }

    // text / number / select / textarea
    const s = String(v ?? "").trim();
    if (!s) return; // ❗ ما تبعتش فاضي
    payload[f.key] = s;
  });

  return payload;
}
/* =========================
   UI building blocks
========================= */
function FieldContainer({ children, full = false }) {
  return <div className={full ? "md:col-span-2" : ""}>{children}</div>;
}
function joinUrl(BASE_URL, subdomain, apiPath) {
  if (!apiPath) return "";
  const cleanBase = String(BASE_URL || "").replace(/\/+$/, "");
  const cleanSub = String(subdomain || "").replace(/^\/+|\/+$/g, "");
  const cleanPath = String(apiPath || "").replace(/^\/+/, "");
  // BASE_URL/subdomain/apiPath
  return [cleanBase, cleanSub, cleanPath].filter(Boolean).join("/");
}

function ImageField({ label, apiPath, BASE_URL, subdomain, isEditing, form, fieldKey }) {
  const { setValue, watch } = form;

  const file = watch(`${fieldKey}__file`);
  const changed = watch(`${fieldKey}__changed`);

  const fullApiUrl = joinUrl(BASE_URL, subdomain, apiPath);

  const [localPreview, setLocalPreview] = React.useState("");

  React.useEffect(() => {
    if (!file) {
      setLocalPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setLocalPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const shownUrl = localPreview || fullApiUrl;

  const onPickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;

    setValue(`${fieldKey}__file`, f, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });

    setValue(`${fieldKey}__changed`, true, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };
 const onClearSelection = () => {
  setValue(`${fieldKey}__file`, null, {
    shouldValidate: true,
    shouldDirty: true,
    shouldTouch: true,
  });

  setValue(`${fieldKey}__changed`, false, {
    shouldValidate: true,
    shouldDirty: true,
    shouldTouch: true,
  });
};

  return (
    <div className="py-2">
      <div className="text-sm font-medium mb-2">{label}</div>

      {/* نفس ستايل الحقول */}
      <div className="rounded-md border bg-muted/20 p-3">
        <div className="flex items-center gap-3">
          {/* Preview أكبر شوية */}
          <div className="h-20 w-20 rounded-md overflow-hidden bg-muted/30 border flex items-center justify-center">
            {shownUrl ? (
              <Image
                width={200}
                height={200}
                src={shownUrl}
                alt={label}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs text-muted-foreground">No image</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            {changed ? (
              <div className="text-xs text-muted-foreground">
                New image selected
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                Current image
              </div>
            )}
          </div>

          {/* Actions تظهر في edit فقط */}
          {isEditing ? (
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onPickFile}
                />
                <span className="text-sm px-3 h-9 inline-flex items-center rounded-md border bg-background hover:bg-muted/20">
                  {shownUrl ? "Change" : "Choose"}
                </span>
              </label>

              {changed ? (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="text-sm px-3 h-9 inline-flex items-center rounded-md border bg-background hover:bg-muted/20"
                >
                  Undo
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
function ReadOnlyRow({ label, value }) {
  const v = value === "" || value == null ? "—" : String(value);

  return (
    <div className="py-2">
      <div className="text-sm font-medium mb-2">{label}</div>
      <div className="h-10 flex items-center px-3 rounded-md border bg-muted/20 text-sm">
        <span className="truncate">{v}</span>
      </div>
    </div>
  );
}

function SwitchTile({ label, checked, disabled, onChange }) {
  return (
    <div className="h-5  rounded-md  bg-muted/10 flex items-center  gap-5">
      <span className="text-sm font-medium">{label}</span>
      <Switch checked={!!checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  );
}

/* =========================
   Field renderer (edit mode)
========================= */
function FieldRow({ field, form, disabled }) {
  const { theme, color } = useThemeColor();
  const { register, setValue, watch, formState } = form;
  const err = formState.errors?.[field.key]?.message;
  const value = watch(field.key);

  // NOTE: readonly/image handled outside

  switch (field.type) {
    case "switch01":
      return (
        <div className="space-y-2 flex">
          <Controller
            name={field.key}
            control={form.control}
            render={({ field: controllerField }) => (
              <SwitchTile
                label={field.label}
                checked={!!controllerField.value}
                disabled={disabled}
                onChange={(checked) => controllerField.onChange(checked)}
              />
            )}
          />
          {err ? <div className="text-xs text-red-500">{String(err)}</div> : null}
        </div>
      );

    case "select": {
      const options = (field.options || []).map((opt) => ({
        label: opt.label,
        value: opt.value,
      }));
      const selectedOption = options.find((opt) => opt.value === value) || null;

      return (
        <div className="space-y-2">
          <label className="text-sm font-medium">{field.label}</label>
          <Select
            options={options}
            value={selectedOption}
            isDisabled={disabled}
            onChange={(selected) =>
              setValue(field.key, selected?.value || "", { shouldValidate: true, shouldDirty: true, shouldTouch: true })
            }
            className="text-sm z-[50]"
            classNamePrefix="react-select"
            styles={selectStyles(theme, color)}
          />
          {err ? <div className="text-xs text-red-500">{String(err)}</div> : null}
        </div>
      );
    }
    case "textarea":
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium">{field.label}</label>
          <Textarea
            disabled={disabled}
            {...register(field.key)}
            className="min-h-[90px] w-full rounded-md  px-3 py-2 text-sm"
            placeholder={field.placeholder}
          />
          {err ? <div className="text-xs text-red-500">{String(err)}</div> : null}
        </div>
      );
    case "time":
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium">{field.label}</label>
          <Input type="time" disabled={disabled} {...register(field.key)} />
          {err ? <div className="text-xs text-red-500">{String(err)}</div> : null}
        </div>
      );

    case "timeSec":
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium">{field.label}</label>
          <Input
            type="text"
            placeholder="HH:mm:ss (e.g. 05:00:00)"
            disabled={disabled}
            {...register(field.key)}
          />
          {err ? <div className="text-xs text-red-500">{String(err)}</div> : null}
        </div>
      );

    case "number":
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium">{field.label}</label>
          <Input
            type="number"
            placeholder={field.placeholder}
            disabled={disabled}
            {...register(field.key)}
          />
          {err ? <div className="text-xs text-red-500">{String(err)}</div> : null}
        </div>
      );

    case "text":
    default:
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium">{field.label}</label>
          <Input
            type="text"
            placeholder={field.placeholder}
            disabled={disabled}
            {...register(field.key)}
          />
          {err ? <div className="text-xs text-red-500">{String(err)}</div> : null}
        </div>
      );
  }
}

/* =========================
   Main card component
========================= */
export default function SettingsCard({ card, settingsObj, onSave, BASE_URL, subdomain, loading }) {
  const [isEditing, setIsEditing] = React.useState(false);

  const schema = React.useMemo(() => buildCardSchema(card.fields), [card.fields]);
  const defaultValues = React.useMemo(
    () => buildDefaultValues(card.fields, settingsObj),
    [card.fields, settingsObj]
  );

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onChange",
  });


  React.useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues]);

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    form.reset(defaultValues);
    setIsEditing(false);
  };
  const handleSubmit = form.handleSubmit(async (values) => {
    if (!form.formState.isDirty) return;

    const payload = buildDirtyApiPayload(
      card.fields,
      values,
      form.formState.dirtyFields
    );

    if (Object.keys(payload).length === 0) return;

    await onSave?.(card.id, payload);

    setIsEditing(false);
  });
  const cardReadOnly = !!card.readOnlyCard;
  const normalFields = card.fields.filter((f) => f.type !== "switch01");
  const switchFields = card.fields.filter((f) => f.type === "switch01");
  const layout = card.layout || {};
  const switchesBelow = layout.switchesBelow !== false;
  const normalGridClass = `grid ${gridColsClass(layout.cols)} gap-4`;
  const switchesGridClass = `flex justify-between items-center flex-wrap gap-4`;
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="text-base">{card.title}</CardTitle>

        {!isEditing ? (
          cardReadOnly ? null : (
            <Button variant="outline" size="sm" onClick={handleEdit}>
              <Pencil className="h-4 w-4" />
            </Button>
          )
        ) : (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!form.formState.isValid || !form.formState.isDirty || loading}
            >
              <Save className="h-4 w-4 mr-2" />
              Save changes
            </Button>
            <Button size="sm" variant="outline" onClick={handleCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-6">
        {!switchesBelow ? (
          <div className={normalGridClass}>
            {card.fields.map((f) => {
              const raw = settingsObj?.[f.key];

              // image field (view/edit)
              if (f.type === "image") {
                const apiPath = raw ? String(raw) : "";
                return (
                  <FieldContainer key={f.key}>
                    <ImageField
                      label={f.label}
                      apiPath={apiPath}
                      BASE_URL={BASE_URL}
                      subdomain={subdomain}
                      isEditing={isEditing}
                      form={form}
                      fieldKey={f.key}
                    />
                  </FieldContainer>
                );
              }

              // readonly mode
              if (!isEditing || f.readonly || f.type === "readonly") {
                // switches in view => tile disabled
                if (f.type === "switch01") {
                  return (
                    <SwitchTile
                      key={f.key}
                      label={f.label}
                      checked={toBool01(settingsObj?.[f.key])}
                      disabled={true}
                      onChange={() => { }}
                    />
                  );
                }

                return (
                  <FieldContainer key={f.key}>
                    <ReadOnlyRow label={f.label} value={raw ?? ""} />
                  </FieldContainer>
                );
              }

              // edit mode => use FieldRow for everything (switch/text/number/select...)
              return (
                <FieldContainer key={f.key}>
                  <FieldRow field={f} form={form} disabled={!isEditing} />
                </FieldContainer>
              );
            })}
          </div>
        ) : (
          <>
            {/* ✅ CASE 2: switches BELOW fields (current behavior) */}
            <div className={normalGridClass}>
              {normalFields.map((f) => {
                const raw = settingsObj?.[f.key];

                if (f.type === "image") {
                  const apiPath = raw ? String(raw) : "";
                  return (
                    <FieldContainer key={f.key}>
                      <ImageField
                        label={f.label}
                        apiPath={apiPath}
                        BASE_URL={BASE_URL}
                        subdomain={subdomain}
                        isEditing={isEditing}
                        form={form}
                        fieldKey={f.key}
                      />
                    </FieldContainer>
                  );
                }

                if (!isEditing || f.readonly || f.type === "readonly") {
                  return (
                    <FieldContainer key={f.key}>
                      <ReadOnlyRow label={f.label} value={raw ?? ""} />
                    </FieldContainer>
                  );
                }

                return (
                  <FieldContainer key={f.key}>
                    <FieldRow field={f} form={form} disabled={!isEditing} />
                  </FieldContainer>
                );
              })}
            </div>

            {switchFields.length > 0 ? (
              <div className={switchesGridClass}>
                {!isEditing
                  ? switchFields.map((f) => (
                    <SwitchTile
                      key={f.key}
                      label={f.label}
                      checked={toBool01(settingsObj?.[f.key])}
                      disabled={true}
                      onChange={() => { }}
                    />
                  ))
                  : switchFields.map((f) => (
                    <FieldContainer key={f.key}>
                      <FieldRow field={f} form={form} disabled={!isEditing} />
                    </FieldContainer>
                  ))}
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
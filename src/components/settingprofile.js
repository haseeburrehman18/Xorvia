"use client";

import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";
import React, { useRef, useState } from "react";
import Image from "next/image";
import { Camera, Mail, Phone, Save, UserRound } from "lucide-react";
import { useStartup } from "./StartupProvider";
import { api } from "../lib/api";
import { apiMessage } from "../lib/format";
import { toast } from "sonner";
import { readAvatar, saveAvatar } from "../lib/clientActions";

function splitName(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return {
    first: parts[0] || "",
    last: parts.slice(1).join(" "),
  };
}

function Settingprofile() {
  const { user, reload } = useStartup();
  const [form, setForm] = useState(() => {
    const name = splitName(user?.name || "");
    return {
      first: name.first,
      last: name.last,
      email: user?.email || "",
      phone: user?.phoneNumber || "",
      bio: user?.bio || "",
    };
  });
  const [saving, setSaving] = useState(false);
  const [avatar, setAvatar] = useState(readAvatar);
  const fileRef = useRef(null);

  const initials =
    `${form.first.charAt(0)}${form.last.charAt(0) || form.first.charAt(1) || ""}`
      .toUpperCase() || "U";
  const completion = Math.round(
    ([form.first, form.last, form.email, form.phone, form.bio].filter(Boolean)
      .length /
      5) *
      100,
  );

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function save() {
    const name = `${form.first} ${form.last}`.trim();
    if (!name || !form.email) {
      toast.error("Name and email are required");
      return;
    }
    setSaving(true);
    try {
      await api.patch("/user", {
        name,
        email: form.email,
        phoneNumber: form.phone,
        bio: form.bio,
      });
      await reload();
      toast.success("Profile saved");
    } catch (error) {
      toast.error(apiMessage(error, "Could not save your profile"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-5 sm:p-7 lg:p-8">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
            Personal information
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">
            Profile
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Keep your public profile and contact information up to date.
          </p>
        </div>
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3 dark:border-indigo-900/60 dark:bg-indigo-950/40">
          <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            Profile completion
          </p>
          <p className="mt-1 text-lg font-bold text-indigo-900 dark:text-indigo-100">
            {completion}%
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-950/60">
          <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-indigo-400 to-purple-500 text-3xl font-bold text-white shadow-xl shadow-indigo-500/20 dark:border-slate-800">
            {avatar ? (
              <Image
                src={avatar}
                alt="Profile"
                width={112}
                height={112}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              if (file.size > 2 * 1024 * 1024) {
                toast.error("Photo must be 2MB or smaller");
                return;
              }
              const reader = new FileReader();
              reader.onload = () => {
                const result = String(reader.result || "");
                saveAvatar(result);
                setAvatar(result);
                toast.success("Photo updated");
              };
              reader.readAsDataURL(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Camera size={16} />
            Change photo
          </button>
          <p className="mt-3 text-xs leading-5 text-slate-400">
            JPG, PNG, GIF or WEBP. Maximum 2MB.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800 sm:p-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="First name" icon={UserRound}>
              <Input
                name="first"
                value={form.first}
                onChange={update}
                placeholder="First name"
              />
            </Field>
            <Field label="Last name" icon={UserRound}>
              <Input
                name="last"
                value={form.last}
                onChange={update}
                placeholder="Last name"
              />
            </Field>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Email address" icon={Mail}>
              <Input
                type="email"
                name="email"
                value={form.email}
                onChange={update}
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Phone number" icon={Phone}>
              <Input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={update}
                placeholder="+92..."
              />
            </Field>
          </div>
          <div className="mt-5">
            <Label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-200">
              Short bio
            </Label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={update}
              rows={4}
              placeholder="Tell your team a little about yourself..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:text-slate-100"
            />
          </div>
          <div className="mt-6 flex justify-end border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <Label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
        <Icon size={15} className="text-indigo-600 dark:text-indigo-300" />
        {label}
      </Label>
      {children}
    </div>
  );
}

export default Settingprofile;

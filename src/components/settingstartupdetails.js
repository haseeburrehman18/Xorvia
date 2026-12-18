"use client";

import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import {
  Building2,
  Globe2,
  MapPin,
  Save,
  Sparkles,
  Target,
} from "lucide-react";
import { useStartup } from "./StartupProvider";
import { api } from "../lib/api";
import { apiMessage, industryValue } from "../lib/format";
import { toast } from "sonner";
import Link from "next/link";
import PageLoader from "./PageLoader";
import { readStartupExtra, saveStartupExtra } from "../lib/clientActions";

const INDUSTRIES = [
  ["technology", "Technology"],
  ["healthcare", "Healthcare"],
  ["finance", "Finance"],
  ["e-commerce", "E-commerce"],
  ["education", "Education"],
  ["food-and-beverage", "Food & beverage"],
  ["logistics", "Logistics"],
  ["real-estate", "Real estate"],
  ["other", "Other"],
];

function Settingstartupdetails() {
  const { startup, loading, reload } = useStartup();
  const [form, setForm] = useState(() => {
    const extra = readStartupExtra(startup?.id);
    return {
      name: startup?.name || "",
      industry: startup?.industry || "",
      description: startup?.description || "",
      targetMarket: startup?.targetMarket || "",
      website: extra.website || "",
      location: extra.location || "",
    };
  });
  const [saving, setSaving] = useState(false);

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function save() {
    if (!startup?.id) {
      toast.error("Create a startup before saving these details");
      return;
    }
    const industry = industryValue(form.industry);
    if (!INDUSTRIES.some(([value]) => value === industry)) {
      toast.error("Choose a valid industry");
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/startup/${startup.id}`, {
        name: form.name,
        industry,
        description: form.description,
        targetMarket: form.targetMarket,
        budgetRange: startup.budgetRange,
      });
      saveStartupExtra(startup.id, {
        website: form.website,
        location: form.location,
      });
      await reload();
      toast.success("Startup details saved");
    } catch (error) {
      toast.error(apiMessage(error, "Could not update startup details"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <PageLoader label="Loading your startup..." />;
  }

  if (!startup) {
    return (
      <div className="p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300">
          <Building2 size={25} />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-950 dark:text-white">
          No startup details yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Create a startup first, then you can manage its business profile here.
        </p>
        <Link
          href="/main"
          className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-5 py-3 text-sm font-bold text-white"
        >
          Create your startup
        </Link>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-7 lg:p-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
          Business profile
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">
          Startup details
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Give SolveSphere the context it needs to create better recommendations.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]"
      >
        <div className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800 sm:p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Startup name" icon={Building2}>
              <Input
                name="name"
                value={form.name}
                onChange={update}
                placeholder="Your startup name"
              />
            </Field>
            <Field label="Industry" icon={Sparkles}>
              <select
                name="industry"
                value={form.industry}
                onChange={update}
                className="h-10 w-full rounded-md border border-slate-200 bg-transparent px-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:text-slate-100"
              >
                <option value="">Choose an industry</option>
                {INDUSTRIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-5">
            <Label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-200">
              Description
            </Label>
            <textarea
              name="description"
              value={form.description}
              onChange={update}
              rows={5}
              placeholder="What does your startup do?"
              className="w-full resize-none rounded-xl border border-slate-200 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:text-slate-100"
            />
          </div>

          <div className="mt-5">
            <Field label="Target market" icon={Target}>
              <Input
                name="targetMarket"
                value={form.targetMarket}
                onChange={update}
                placeholder="e.g. Small businesses in Pakistan"
              />
            </Field>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Website" icon={Globe2}>
              <Input
                type="url"
                name="website"
                value={form.website}
                onChange={update}
                placeholder="https://..."
              />
            </Field>
            <Field label="Location" icon={MapPin}>
              <Input
                name="location"
                value={form.location}
                onChange={update}
                placeholder="City, country"
              />
            </Field>
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save startup"}
            </button>
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-purple-50 p-6 dark:border-indigo-900/60 dark:from-indigo-950/50 dark:to-slate-950">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-300">
            <Sparkles size={21} />
          </div>
          <h3 className="mt-4 font-bold text-slate-950 dark:text-white">
            Better context, better ideas
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            A clear description and target market help the platform tailor your
            business plan and growth recommendations.
          </p>
        </aside>
      </form>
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

export default Settingstartupdetails;

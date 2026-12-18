"use client";

import React, { useState } from "react";
import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";
import {
  Bell,
  CheckCircle2,
  LockKeyhole,
  LogOut,
  Palette,
  ShieldCheck,
  Trash2,
  WalletCards,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { api } from "../lib/api";
import { apiMessage, CURRENCIES, setPreferredCurrency } from "../lib/format";
import { useCurrency } from "../lib/useCurrency";
import {
  readNotifications,
  saveNotifications,
  signOutToHome,
} from "../lib/clientActions";
import { useStartup } from "./StartupProvider";

function Settingaccount() {
  const { theme, setTheme } = useTheme();
  const { user } = useStartup();
  const currency = useCurrency();
  const [notes, setNotes] = useState(readNotifications);
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [saving, setSaving] = useState(false);

  function update(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function savePassword() {
    if (!form.currentPassword || !form.newPassword) {
      toast.error("Enter your current password and a new password");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setSaving(true);
    try {
      await api.post("/user/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Password updated");
    } catch (error) {
      toast.error(apiMessage(error, "Could not update your password"));
    } finally {
      setSaving(false);
    }
  }

  function updateNote(key, value) {
    const next = { ...notes, [key]: value };
    setNotes(next);
    saveNotifications(next);
    toast.success("Notification preference updated");
  }

  function updateCurrency(event) {
    setPreferredCurrency(event.target.value);
    toast.success("Display currency updated");
  }

  async function handleLogout() {
    toast.success("Signed out");
    await signOutToHome();
  }

  async function deleteAccount() {
    if (!window.confirm("Delete your account? This cannot be undone.")) return;
    try {
      await api.delete("/user");
      toast.success("Account deleted");
      await signOutToHome();
    } catch (error) {
      toast.error(apiMessage(error, "Could not delete the account"));
    }
  }

  return (
    <div className="p-5 sm:p-7 lg:p-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
          Security & preferences
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-950 dark:text-white sm:text-2xl">
          Account
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Manage sign-in security, appearance, currency and notifications.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-5 dark:border-indigo-900/60 dark:from-indigo-950/50 dark:to-slate-950 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-300">
            <ShieldCheck size={23} />
          </div>
          <div>
            <p className="font-bold text-slate-950 dark:text-white">
              {user?.email || "Your account"}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {user?.plan === "FREE" ? "Free plan" : `${user?.plan || "Current"} plan`}
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300">
          <CheckCircle2 size={15} />
          Account active
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Change password" icon={LockKeyhole}>
          <div className="space-y-4">
            <PasswordField
              label="Current password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={update}
            />
            <PasswordField
              label="New password"
              name="newPassword"
              value={form.newPassword}
              onChange={update}
            />
            <PasswordField
              label="Confirm new password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={update}
            />
            <button
              type="button"
              onClick={savePassword}
              disabled={saving}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Updating..." : "Update password"}
            </button>
          </div>
        </Card>

        <Card title="Appearance" icon={Palette}>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            Choose how SolveSphere looks on this device.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {["light", "dark", "system"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTheme(option)}
                className={`rounded-xl border px-3 py-3 text-xs font-bold capitalize transition ${
                  theme === option
                    ? "border-indigo-500 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
                    : "border-slate-200 text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </Card>

        <Card title="Display currency" icon={WalletCards}>
          <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
            Choose the currency used to display financial amounts.
          </p>
          <select
            id="display-currency"
            value={currency}
            onChange={updateCurrency}
            className="mt-4 h-11 w-full rounded-xl border border-slate-200 bg-transparent px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:text-slate-100"
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name} ({item.code})
              </option>
            ))}
          </select>
        </Card>

        <Card title="Notifications" icon={Bell}>
          <div className="space-y-3">
            <NotificationRow
              title="Email notifications"
              description="Important account and workspace updates"
              checked={notes.email}
              onChange={(value) => updateNote("email", value)}
            />
            <NotificationRow
              title="Marketing emails"
              description="Product news and helpful resources"
              checked={notes.marketing}
              onChange={(value) => updateNote("marketing", value)}
            />
            <NotificationRow
              title="Weekly reports"
              description="A summary of your startup progress"
              checked={notes.reports}
              onChange={(value) => updateNote("reports", value)}
            />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800">
          <h3 className="font-bold text-slate-950 dark:text-white">Sign out</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            End your current session on this device.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-200"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>

        <div className="rounded-3xl border border-red-200 bg-red-50/60 p-5 dark:border-red-900/60 dark:bg-red-950/20">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
            <Trash2 size={18} />
            <h3 className="font-bold">Delete account</h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-red-700/80 dark:text-red-300/80">
            Permanently remove your account and workspace data. This cannot be undone.
          </p>
          <button
            type="button"
            onClick={deleteAccount}
            className="mt-4 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700"
          >
            Delete account
          </button>
        </div>
      </div>
    </div>
  );
}

function Card({ title, icon: Icon, children }) {
  return (
    <section className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300">
          <Icon size={19} />
        </div>
        <h3 className="font-bold text-slate-950 dark:text-white">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function PasswordField({ label, name, value, onChange }) {
  return (
    <div>
      <Label
        htmlFor={name}
        className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-200"
      >
        {label}
      </Label>
      <Input
        id={name}
        type="password"
        name={name}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

function NotificationRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/60">
      <div>
        <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
          {title}
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default Settingaccount;

"use client";
import React, { useState } from "react";
import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";
import { BiLogOut } from "react-icons/bi";
import { IoMoonOutline, IoSunnyOutline } from "react-icons/io5";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { api } from "../lib/api";
import {
  apiMessage,
  CURRENCIES,
  setPreferredCurrency,
} from "../lib/format";
import { useCurrency } from "../lib/useCurrency";
import {
  readNotifications,
  saveNotifications,
  signOutToHome,
} from "../lib/clientActions";

function Settingaccount() {
  const { resolvedTheme, setTheme } = useTheme();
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
    <div className="">
      <div className="rounded-b-2xl bg-white ">
        <div className="p-5">
          <div className="font-bold mb-4">
            <h1 className="text-lg">Account Settings</h1>
          </div>
          <div className="sm:w-full md:w-[70%] lg:w-[70%]">
            <div>
              <h1 className="font-bold">Change Password</h1>
              <div className="my-3">
                <Label className="font-semibold text-[#374160] text-sm">
                  Current Password
                </Label>
                <Input
                  className="mt-1"
                  type="password"
                  name="currentPassword"
                  value={form.currentPassword}
                  onChange={update}
                />
              </div>
              <div className="my-3">
                <Label className="font-semibold text-[#374160] text-sm">
                  New Password
                </Label>
                <Input
                  className="mt-1"
                  type="password"
                  name="newPassword"
                  value={form.newPassword}
                  onChange={update}
                />
              </div>
              <div className="my-3">
                <Label className="font-semibold text-[#374160] text-sm">
                  Confirm New Password
                </Label>
                <Input
                  className="mt-1"
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={update}
                />
              </div>
              <div className="">
                <button
                  onClick={savePassword}
                  disabled={saving}
                  className="rounded-xl py-3 px-6 text-sm shadow text-white font-semibold bg-linear-to-r from-[#4dbea9] to-[#07dfe2]"
                >
                  {saving ? "Saving..." : "Update Password"}
                </button>
              </div>
              <div className="mt-6">
                <h1 className="mb-3 font-bold">Appearance</h1>
                <div className="flex items-center justify-between rounded-2xl bg-[#f4f7fa] p-4 dark:bg-slate-800">
                  <div className="flex items-center gap-3">
                    {resolvedTheme === "dark" ? <IoMoonOutline /> : <IoSunnyOutline />}
                    <div>
                      <h2 className="font-bold">Dark mode</h2>
                      <p className="text-sm text-gray-500">
                        Use the same appearance across your workspace
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={resolvedTheme === "dark"}
                    disabled={!resolvedTheme}
                    onCheckedChange={(enabled) =>
                      setTheme(enabled ? "dark" : "light")
                    }
                    aria-label="Toggle dark mode"
                  />
                </div>
              </div>
              <div className="mt-6">
                <h1 className="font-bold mb-3">Display Currency</h1>
                <div className="rounded-2xl bg-[#f4f7fa] p-4 dark:bg-slate-800">
                  <label htmlFor="display-currency" className="font-semibold">
                    Currency for financial amounts
                  </label>
                  <p className="mt-1 text-sm text-gray-500">
                    Backend amounts are treated as PKR and converted using approximate exchange rates.
                  </p>
                  <select
                    id="display-currency"
                    value={currency}
                    onChange={updateCurrency}
                    className="mt-2 block w-full rounded-lg border border-gray-200 bg-white p-3"
                  >
                    {CURRENCIES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.name} ({item.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-6">
                <h1 className="font-bold mb-3">Notifications</h1>
                <div className="flex items-center justify-between rounded-2xl bg-[#f4f7fa] p-4 dark:bg-slate-800">
                  <div>
                    <h1 className="font-bold">Email notifications</h1>
                    <p className="text-sm font-semibold text-gray-400">
                      Recieve updates via email
                    </p>
                  </div>
                  <div>
                    <Switch
                      checked={notes.email}
                      onCheckedChange={(value) => updateNote("email", value)}
                    />
                  </div>
                </div>
                <div className="my-3 flex items-center justify-between rounded-2xl bg-[#f4f7fa] p-4 dark:bg-slate-800">
                  <div>
                    <h1 className="font-bold">Marketing emails</h1>
                    <p className="text-sm font-semibold text-gray-400">
                      Recieve updates via email
                    </p>
                  </div>
                  <div>
                    <Switch
                      checked={notes.marketing}
                      onCheckedChange={(value) => updateNote("marketing", value)}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-[#f4f7fa] p-4 dark:bg-slate-800">
                  <div>
                    <h1 className="font-bold">Weekly reports</h1>
                    <p className="text-sm font-semibold text-gray-400">
                      Recieve updates via email
                    </p>
                  </div>
                  <div className="">
                    <Switch
                      checked={notes.reports}
                      onCheckedChange={(value) => updateNote("reports", value)}
                    />
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border mt-6 p-4 bg-[#FEF2F2]">
                <h1 className="text-sm text-[#9f2d2c] font-bold mb-2">
                  Danger Zone
                </h1>
                <p className="text-[12px] text-[#B91C28] my-3">
                  Once you delete your account, there is no going back. Please
                  be certain.
                </p>
                <button
                  onClick={deleteAccount}
                  className="rounded-xl text-sm font-semibold text-white bg-[#DC2626] py-3 px-4"
                >
                  Delete Account
                </button>
              </div>
              <hr className="text-gray-300 my-6" />
              <div>
                <button
                  onClick={handleLogout}
                  className="flex items-center text-white gap-2 rounded-xl bg-[#111827] py-2 px-3"
                >
                  <p>
                    <BiLogOut />
                  </p>
                  <p className="font-bold">Logout</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settingaccount;

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LockKeyhole, Save } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { changePasswordApi, updateProfileApi } from "@/lib/auth";

export default function SettingsPage() {
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [githubUsername, setGithubUsername] = useState(user?.githubUsername ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedinUrl ?? "");
  const [profileMsg, setProfileMsg] = useState("");

  useEffect(() => {
    if (!user) return;
    const t = setTimeout(() => {
      setFullName(user.fullName ?? "");
      setBio(user.bio ?? "");
      setGithubUsername(user.githubUsername ?? "");
      setLinkedinUrl(user.linkedinUrl ?? "");
    }, 0);
    return () => clearTimeout(t);
  }, [user]);
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  async function handleProfileSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setSavingProfile(true);

    try {
      const updated = await updateProfileApi({
        fullName: fullName.trim(),
        bio: bio.trim(),
        githubUsername: githubUsername.trim(),
        linkedinUrl: linkedinUrl.trim(),
      });
      setUser(updated);
      setProfileMsg("Profile updated successfully.");
    } catch (err) {
      setProfileErr(getApiErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    if (newPassword !== confirmNewPassword) {
      setPwErr("New passwords do not match.");
      return;
    }

    setSavingPw(true);
    try {
      const res = await changePasswordApi({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setPwMsg(res.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setPwErr(getApiErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-5 sm:p-8">
      <div>
        <p className="text-sm font-medium text-[#635BDB]">ACCOUNT</p>
        <h1 className="mt-1 text-2xl font-bold text-[#171923] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-[#667085]">
          Manage your profile details and password.
        </p>
      </div>

      <form
        onSubmit={handleProfileSubmit}
        className="rounded-2xl border border-[#EAECF0] bg-white p-6 space-y-4"
      >
        <h2 className="font-bold text-[#171923]">Profile Information</h2>

        <div>
          <label className="block text-sm font-medium text-[#344054] mb-1">
            Email address
          </label>
          <input
            value={user?.email ?? ""}
            disabled
            className="w-full rounded-xl border border-[#EAECF0] bg-gray-50 px-4 py-2.5 text-sm text-gray-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#344054] mb-1">
            Full name
          </label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#635BDB]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#344054] mb-1">
            Bio
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="Tell us about your learning goals..."
            className="w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#635BDB]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#344054] mb-1">
              GitHub username
            </label>
            <input
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="octocat"
              className="w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#344054] mb-1">
              LinkedIn URL
            </label>
            <input
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            />
          </div>
        </div>

        {profileErr && <p className="text-xs text-red-600">{profileErr}</p>}
        {profileMsg && <p className="text-xs text-green-600">{profileMsg}</p>}

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
        >
          <Save size={16} />
          {savingProfile ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-2xl border border-[#EAECF0] bg-white p-6 space-y-4"
      >
        <h2 className="font-bold text-[#171923]">Change Password</h2>

        <div>
          <label className="block text-sm font-medium text-[#344054] mb-1">
            Current password
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#635BDB]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#344054] mb-1">
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
              className="w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#344054] mb-1">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              minLength={8}
              required
              className="w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            />
          </div>
        </div>

        {pwErr && <p className="text-xs text-red-600">{pwErr}</p>}
        {pwMsg && <p className="text-xs text-green-600">{pwMsg}</p>}

        <button
          type="submit"
          disabled={savingPw}
          className="inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
        >
          <LockKeyhole size={16} />
          {savingPw ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

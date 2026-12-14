import { useState } from "react";
import { Pencil } from "lucide-react";
import { useMyProfile } from "../hooks/useMyProfile";
import { useUpdateProfile } from "../hooks/useUpdateProfile";

export default function SettingsPage() {
  const { data: employee, isLoading, isError } = useMyProfile();

  const updateProfile = useUpdateProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  function handleEdit() {
    if (!employee) return;

    updateProfile.reset();

    setFirstName(employee.firstName);
    setLastName(employee.lastName);
    setIsEditing(true);
  }

  function handleCancel() {
    setIsEditing(false);
    updateProfile.reset();
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!firstName.trim() || !lastName.trim()) return;

    try {
      await updateProfile.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });

      setIsEditing(false);
    } catch {
      // Error is displayed through updateProfile.isError
    }
  }

  if (isLoading) {
    return <p>Loading profile...</p>;
  }

  if (isError || !employee) {
    return <p>Unable to load employee profile.</p>;
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      </div>

      {/* Profile card */}
      <section className="border border-gray-200  bg-white p-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center
                          rounded-full bg-blue-50 text-lg font-semibold
                          text-blue-600"
          >
            {employee.firstName[0]}
            {employee.lastName[0]}
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              {employee.firstName} {employee.lastName}
            </h2>

            <p className="text-xs font-medium text-gray-500">{employee.role}</p>
          </div>
        </div>

        <div className="my-6 border-t border-gray-200" />

        {/* Section heading */}
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-semibold">Personal information</h3>

          {!isEditing && (
            <button
              type="button"
              onClick={handleEdit}
              className="flex items-center gap-2
                        border border-gray-300 px-3 py-1.5
                         text-sm text-gray-600 transition-colors
                         hover:bg-gray-50 disabled:cursor-not-allowed"
              disabled={employee.role === "EMPLOYEE"}
            >
              <Pencil size={14} />
              Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* First name */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor={isEditing ? "firstName" : undefined}
                className="text-sm text-gray-500"
              >
                First name
              </label>

              {isEditing ? (
                <input
                  id="firstName"
                  autoComplete="given-name"
                  type="text"
                  required
                  value={firstName}
                  disabled={updateProfile.isPending}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="border border-gray-300
                             px-3 py-2 outline-none
                             focus:border-blue-500 focus:ring-1
                             focus:ring-blue-500"
                />
              ) : (
                <p className="text-sm font-medium">{employee.firstName}</p>
              )}
            </div>

            {/* Last name */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor={isEditing ? "lastName" : undefined}
                className="text-sm text-gray-500"
              >
                Last name
              </label>

              {isEditing ? (
                <input
                  id="lastName"
                  autoComplete="family-name"
                  type="text"
                  required
                  value={lastName}
                  disabled={updateProfile.isPending}
                  onChange={(event) => setLastName(event.target.value)}
                  className="border border-gray-300
                             px-3 py-2 outline-none
                             focus:border-blue-500 focus:ring-1
                             focus:ring-blue-500"
                />
              ) : (
                <p className="text-sm font-medium">{employee.lastName}</p>
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1">
              <span className="text-sm text-gray-500">Email address</span>

              <p className="text-sm font-medium">{employee.email}</p>
            </div>

            {/* Role */}
            <div className="flex flex-col gap-1">
              <span className="text-sm text-gray-500">Role</span>

              <p className="text-sm font-medium capitalize">
                {employee.role.toLowerCase()}
              </p>
            </div>
          </div>

          {/* Error message */}
          {updateProfile.isError && (
            <p
              role="alert"
              className="mt-4 bg-red-50 p-3
                         text-sm text-red-700"
            >
              Unable to save your changes.
            </p>
          )}

          {/* Edit actions */}
          {isEditing && (
            <div
              className="mt-6 flex justify-end gap-3
                            border-t border-gray-200 pt-4"
            >
              <button
                type="button"
                onClick={handleCancel}
                disabled={updateProfile.isPending}
                className="cursor-pointer border
                           border-gray-300 px-4 py-2 text-sm
                           font-medium hover:bg-gray-50
                           disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  updateProfile.isPending ||
                  !firstName.trim() ||
                  !lastName.trim()
                }
                className="cursor-pointer bg-blue-600
                           px-4 py-2 text-sm font-medium text-white
                           hover:bg-blue-700 disabled:opacity-50"
              >
                {updateProfile.isPending ? "Saving..." : "Save changes"}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Security card */}
      <section className="border border-gray-200 bg-white p-6 mt-4">
        <h3 className="font-semibold">Security</h3>

        <div className="my-4 border-t border-gray-200" />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Password</p>
          </div>

          <button
            type="button"
            disabled
            className="border border-gray-300 px-3 py-2
                       text-sm font-medium disabled:opacity-50"
          >
            Change password
          </button>
        </div>
      </section>
    </div>
  );
}

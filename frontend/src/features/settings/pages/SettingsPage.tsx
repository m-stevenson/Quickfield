import { useState, type SubmitEvent } from "react";
import { Pencil } from "lucide-react";
import { useMyProfile } from "../hooks/useMyProfile";
import { useUpdateProfile } from "../hooks/useUpdateProfile";

const inputClassName =
  "min-h-11 w-full min-w-0 border border-gray-300 " +
  "px-3 py-2.5 text-base outline-none focus:border-blue-500 " +
  "focus:ring-1 focus:ring-blue-500 sm:text-sm";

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

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      updateProfile.isPending ||
      !firstName.trim() ||
      !lastName.trim()
    ) {
      return;
    }

    try {
      await updateProfile.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });

      setIsEditing(false);
    } catch {
      // Error displayed through updateProfile.isError
    }
  }

  if (isLoading) {
    return (
      <p className="p-6 text-center text-sm text-gray-500">
        Loading profile...
      </p>
    );
  }

  if (isError || !employee) {
    return (
      <p className="text-sm text-red-600">
        Unable to load employee profile.
      </p>
    );
  }

  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-4 sm:gap-6">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl text-center lg:text-left mt-2 lg:mt-0">
          Settings
        </h1>
      </div>

      {/* Profile card */}
      <section className="min-w-0 border border-gray-200 bg-white p-4 sm:p-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            className="flex size-12 shrink-0 items-center
                       justify-center rounded-full bg-blue-50
                       text-lg font-semibold text-blue-600
                       sm:size-14"
          >
            {employee.firstName[0]}
            {employee.lastName[0]}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="wrap-break-word text-base font-semibold sm:text-lg">
              {employee.firstName} {employee.lastName}
            </h2>

            <p className="mt-1 text-xs font-medium text-gray-500">
              {employee.role}
            </p>
          </div>
        </div>

        <div className="my-5 border-t border-gray-200 sm:my-6" />

        {/* Section heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">
            Personal information
          </h3>

          {!isEditing && (
            <button
              type="button"
              onClick={handleEdit}
              disabled={employee.role === "EMPLOYEE"}
              className="flex min-h-11 shrink-0 items-center
                         justify-center gap-2 border
                         border-gray-300 px-3 py-2
                         text-sm font-medium text-gray-600
                         hover:bg-gray-50 disabled:opacity-50"
            >
              <Pencil size={14} />
              Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            {/* First name */}
            <div className="flex min-w-0 flex-col gap-1">
              <label
                htmlFor={isEditing ? "firstName" : undefined}
                className="text-sm text-gray-500"
              >
                First name
              </label>

              {isEditing ? (
                <input
                  id="firstName"
                  name="firstName"
                  autoComplete="given-name"
                  type="text"
                  required
                  value={firstName}
                  disabled={updateProfile.isPending}
                  onChange={(event) =>
                    setFirstName(event.target.value)
                  }
                  className={inputClassName}
                />
              ) : (
                <p className="wrap-break-word text-sm font-medium">
                  {employee.firstName}
                </p>
              )}
            </div>

            {/* Last name */}
            <div className="flex min-w-0 flex-col gap-1">
              <label
                htmlFor={isEditing ? "lastName" : undefined}
                className="text-sm text-gray-500"
              >
                Last name
              </label>

              {isEditing ? (
                <input
                  id="lastName"
                  name="lastName"
                  autoComplete="family-name"
                  type="text"
                  required
                  value={lastName}
                  disabled={updateProfile.isPending}
                  onChange={(event) =>
                    setLastName(event.target.value)
                  }
                  className={inputClassName}
                />
              ) : (
                <p className="wrap-break-word text-sm font-medium">
                  {employee.lastName}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm text-gray-500">
                Email address
              </span>

              <p className="break-all text-sm font-medium">
                {employee.email}
              </p>
            </div>

            {/* Role */}
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-sm text-gray-500">
                Role
              </span>

              <p className="text-sm font-medium capitalize">
                {employee.role.toLowerCase()}
              </p>
            </div>
          </div>

          {/* Error message */}
          {updateProfile.isError && (
            <p
              role="alert"
              className="mt-4 wrap-break-word bg-red-50
                         p-3 text-sm text-red-700"
            >
              Unable to save your changes.
            </p>
          )}

          {/* Edit actions */}
          {isEditing && (
            <div
              className="mt-6 flex flex-col-reverse gap-2
                         border-t border-gray-200 pt-4
                         sm:flex-row sm:justify-end sm:gap-3"
            >
              <button
                type="button"
                onClick={handleCancel}
                disabled={updateProfile.isPending}
                className="min-h-11 w-full border border-gray-300
                           px-4 py-2.5 text-sm font-medium
                           hover:bg-gray-50 disabled:opacity-50
                           sm:w-auto"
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
                className="min-h-11 w-full bg-blue-600
                           px-4 py-2.5 text-sm font-medium
                           text-white hover:bg-blue-700
                           disabled:opacity-50 sm:w-auto"
              >
                {updateProfile.isPending
                  ? "Saving..."
                  : "Save changes"}
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Security card */}
      <section className="min-w-0 border border-gray-200 bg-white p-4 sm:p-6">
        <h3 className="font-semibold">Security</h3>

        <div className="my-4 border-t border-gray-200" />

        <div
          className="flex flex-col gap-3
                     sm:flex-row sm:items-center
                     sm:justify-between"
        >
          <p className="text-sm font-medium">
            Password
          </p>

          <button
            type="button"
            disabled
            className="min-h-11 w-full border border-gray-300
                       px-4 py-2.5 text-sm font-medium
                       disabled:opacity-50 sm:w-auto"
          >
            Change password
          </button>
        </div>
      </section>
    </div>
  );
}
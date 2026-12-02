import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { employeeFields, getEmployee, saveEmployee } from "../api/employees";
import { useAuth } from "../auth/AuthContext";
import {
  BackLink,
  EmployeeAvatar,
  ErrorNotice,
  Field,
  focusError,
  Icon,
  Loading,
  PageHeading,
} from "../components/Shared";
import { validateEmployee, validatePicture } from "../lib/validation";

function EmployeeForm({ employee, id }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      employeeFields.map((field) => [
        field,
        field === "date_of_joining"
          ? employee?.[field]?.slice(0, 10) || ""
          : String(employee?.[field] ?? ""),
      ]),
    ),
  );
  const [errors, setErrors] = useState({});
  const [picture, setPicture] = useState(null);
  const [pictureError, setPictureError] = useState("");
  const [preview, setPreview] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: () => saveEmployee(id, values, picture),
    onSuccess: (data) => {
      client.invalidateQueries({ queryKey: ["employees", user._id] });
      client.setQueryData(["employee", user._id, data._id], data);
      navigate(`/employees/${data._id}`, {
        replace: true,
        state: {
          notice: id
            ? "Employee updated successfully."
            : "Employee added successfully.",
        },
      });
    },
  });
  useEffect(() => {
    if (!picture) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(picture);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [picture]);
  const change = (event) =>
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  function selectPicture(event) {
    const file = event.target.files?.[0] || null;
    const issue = validatePicture(file);
    setPictureError(issue);
    setPicture(issue ? null : file);
    if (issue) event.target.value = "";
  }
  function submit(event) {
    event.preventDefault();
    const issues = validateEmployee(values);
    setErrors(issues);
    save.reset();
    if (Object.keys(issues).length) return focusError(issues);
    if (pictureError)
      return document.getElementById("profile-picture")?.focus();
    save.mutate();
  }
  return (
    <form className="employee-form" noValidate onSubmit={submit}>
      <div className="form-main">
        <section className="panel form-card">
          <h2>Personal details</h2>
          <p className="section-description">
            All employee fields are required. A picture is optional.
          </p>
          <div className="form-grid">
            <Field
              label="First name"
              name="first_name"
              value={values.first_name}
              onChange={change}
              error={errors.first_name}
              required
              maxLength={60}
              autoComplete="off"
            />
            <Field
              label="Last name"
              name="last_name"
              value={values.last_name}
              onChange={change}
              error={errors.last_name}
              required
              maxLength={60}
              autoComplete="off"
            />
            <div className="span-two">
              <Field
                label="Email address"
                name="email"
                type="email"
                value={values.email}
                onChange={change}
                error={errors.email}
                required
                autoComplete="off"
              />
            </div>
          </div>
          <hr />
          <h2>Employment details</h2>
          <p className="section-description">
            Keep role, department and compensation current.
          </p>
          <div className="form-grid">
            <Field
              label="Position"
              name="position"
              value={values.position}
              onChange={change}
              error={errors.position}
              required
              maxLength={100}
            />
            <Field
              label="Department"
              name="department"
              value={values.department}
              onChange={change}
              error={errors.department}
              required
              maxLength={100}
              list="departments"
            />
            <datalist id="departments">
              <option value="Engineering" />
              <option value="Marketing" />
              <option value="Operations" />
              <option value="Finance" />
              <option value="Human Resources" />
            </datalist>
            <Field
              label="Annual salary (CAD)"
              name="salary"
              type="number"
              step="0.01"
              min="0.01"
              max="1000000000"
              value={values.salary}
              onChange={change}
              error={errors.salary}
              required
            />
            <Field
              label="Date of joining"
              name="date_of_joining"
              type="date"
              value={values.date_of_joining}
              onChange={change}
              error={errors.date_of_joining}
              required
            />
          </div>
        </section>
        <ErrorNotice error={save.error} />
        <div className="form-actions">
          <Link
            className={`button button-secondary ${save.isPending ? "disabled-link" : ""}`}
            aria-disabled={save.isPending}
            to={id ? `/employees/${id}` : "/employees"}
            onClick={(event) => {
              if (save.isPending) event.preventDefault();
            }}
          >
            Cancel
          </Link>
          <button
            className="button button-primary"
            disabled={save.isPending || Boolean(pictureError)}
          >
            {save.isPending
              ? "Saving..."
              : id
                ? "Save changes"
                : "Add employee"}
          </button>
        </div>
      </div>
      <aside className="panel picture-card">
        <h2>Profile picture</h2>
        <p className="section-description">
          Give this employee a familiar face.
        </p>
        <div className="picture-preview">
          {preview ? (
            <img src={preview} alt="Selected profile picture preview" />
          ) : (
            <EmployeeAvatar
              employee={
                employee || {
                  first_name: values.first_name,
                  last_name: values.last_name,
                }
              }
              large
            />
          )}
        </div>
        <div className="file-control">
          <label htmlFor="profile-picture">
            <Icon name="upload" size={17} />
            {employee?.profile_picture ? "Replace picture" : "Choose picture"}
          </label>
          <input
            id="profile-picture"
            name="profile_picture"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={selectPicture}
            aria-invalid={Boolean(pictureError)}
            aria-describedby={pictureError ? "picture-error" : "picture-hint"}
          />
        </div>
        <p id="picture-hint" className="field-hint">
          JPEG, PNG or WebP. Maximum 2 MB.
        </p>
        {picture && <p className="selected-file">{picture.name}</p>}
        {pictureError && (
          <p id="picture-error" className="field-error" role="alert">
            {pictureError}
          </p>
        )}
        {(picture || pictureError) && (
          <button
            type="button"
            className="button button-quiet"
            onClick={() => {
              setPicture(null);
              setPictureError("");
              document.getElementById("profile-picture").value = "";
            }}
          >
            Clear selection
          </button>
        )}
      </aside>
    </form>
  );
}

export default function EmployeeFormPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["employee", user._id, id],
    queryFn: ({ signal }) => getEmployee(id, signal),
    enabled: Boolean(id),
  });
  if (id && query.isPending)
    return (
      <>
        <BackLink />
        <Loading message="Loading employee for editing..." />
      </>
    );
  if (id && query.isError)
    return (
      <>
        <BackLink />
        <PageHeading title="Cannot edit this employee" />
        <ErrorNotice error={query.error} />
      </>
    );
  return (
    <>
      <BackLink />
      <PageHeading
        eyebrow={id ? "UPDATE A RECORD" : "GROW YOUR DIRECTORY"}
        title={id ? "Edit employee" : "Add an employee"}
        description={
          id
            ? "Make changes and save the latest employee details."
            : "A few details today. A more organized team tomorrow."
        }
      />
      <EmployeeForm
        key={id || "new"}
        id={id}
        employee={id ? query.data : null}
      />
    </>
  );
}

import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteEmployee, getEmployee } from "../api/employees";
import { useAuth } from "../auth/AuthContext";
import {
  BackLink,
  DeleteDialog,
  EmployeeAvatar,
  ErrorNotice,
  Icon,
  Loading,
  PageHeading,
  SuccessNotice,
} from "../components/Shared";
import { dateLabel, money } from "../lib/validation";

export default function EmployeeDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const client = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const query = useQuery({
    queryKey: ["employee", user._id, id],
    queryFn: ({ signal }) => getEmployee(id, signal),
  });
  const remove = useMutation({
    mutationFn: () => deleteEmployee(id),
    onSuccess: () => {
      client.removeQueries({ queryKey: ["employee", user._id, id] });
      client.invalidateQueries({ queryKey: ["employees", user._id] });
      navigate("/employees", {
        replace: true,
        state: { notice: "Employee deleted successfully." },
      });
    },
  });
  if (query.isPending)
    return (
      <>
        <BackLink />
        <Loading message="Loading employee details..." />
      </>
    );
  if (query.isError)
    return (
      <>
        <BackLink />
        <PageHeading
          title="Employee unavailable"
          description="We could not open this employee record."
        />
        <ErrorNotice error={query.error} />
        {query.error.response?.status >= 500 && (
          <button
            className="button button-secondary"
            onClick={() => query.refetch()}
          >
            Try again
          </button>
        )}
      </>
    );
  const employee = query.data;
  return (
    <>
      <BackLink />
      <PageHeading
        eyebrow="EMPLOYEE PROFILE"
        title={`${employee.first_name} ${employee.last_name}`}
        description={`${employee.position} · ${employee.department}`}
      >
        <Link className="button button-primary" to={`/employees/${id}/edit`}>
          <Icon name="edit" size={17} />
          Edit employee
        </Link>
        <button
          className="button button-secondary danger-outline"
          onClick={() => setConfirm(true)}
        >
          <Icon name="trash" size={17} />
          Delete
        </button>
      </PageHeading>
      <SuccessNotice>{location.state?.notice}</SuccessNotice>
      <div className="details-grid">
        <section className="panel profile-card">
          <EmployeeAvatar employee={employee} large />
          <h2>
            {employee.first_name} {employee.last_name}
          </h2>
          <p>{employee.position}</p>
          <span className="department-badge">{employee.department}</span>
          <a className="profile-email" href={`mailto:${employee.email}`}>
            {employee.email}
          </a>
        </section>
        <section className="panel details-card">
          <h2>Employee information</h2>
          <dl className="detail-list">
            <div>
              <dt>First name</dt>
              <dd>{employee.first_name}</dd>
            </div>
            <div>
              <dt>Last name</dt>
              <dd>{employee.last_name}</dd>
            </div>
            <div className="detail-wide">
              <dt>Email address</dt>
              <dd>{employee.email}</dd>
            </div>
            <div>
              <dt>Position</dt>
              <dd>{employee.position}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{employee.department}</dd>
            </div>
            <div>
              <dt>Annual salary</dt>
              <dd>{money(employee.salary)}</dd>
            </div>
            <div>
              <dt>Date of joining</dt>
              <dd>{dateLabel(employee.date_of_joining)}</dd>
            </div>
          </dl>
          <h3 className="record-heading">Record details</h3>
          <dl className="record-list">
            <div>
              <dt>Employee ID</dt>
              <dd>{employee._id}</dd>
            </div>
            <div>
              <dt>Owner ID</dt>
              <dd>{employee.user}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{dateLabel(employee.created_at)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{dateLabel(employee.updated_at)}</dd>
            </div>
          </dl>
        </section>
      </div>
      {confirm && (
        <DeleteDialog
          employee={employee}
          pending={remove.isPending}
          error={remove.error}
          onCancel={() => setConfirm(false)}
          onConfirm={() => remove.mutate()}
        />
      )}
    </>
  );
}

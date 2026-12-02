import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteEmployee, listEmployees } from "../api/employees";
import { useAuth } from "../auth/AuthContext";
import {
  DeleteDialog,
  EmployeeAvatar,
  ErrorNotice,
  Icon,
  Loading,
  PageHeading,
  SuccessNotice,
} from "../components/Shared";
import { dateLabel, money } from "../lib/validation";

export default function EmployeeListPage() {
  const { user } = useAuth();
  const location = useLocation();
  const client = useQueryClient();
  const [inputs, setInputs] = useState({ department: "", position: "" });
  const [filters, setFilters] = useState({ department: "", position: "" });
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState(location.state?.notice || "");
  const query = useQuery({
    queryKey: ["employees", user._id, filters.department, filters.position],
    queryFn: ({ signal }) => listEmployees(filters, signal),
  });
  const remove = useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      setSelected(null);
      setNotice("Employee deleted successfully.");
      client.invalidateQueries({ queryKey: ["employees", user._id] });
      client.removeQueries({ queryKey: ["employee", user._id] });
    },
  });
  const employees = query.data || [];
  const searching = Boolean(filters.department || filters.position);
  function search(event) {
    event.preventDefault();
    const next = {
      department: inputs.department.trim(),
      position: inputs.position.trim(),
    };
    if (
      next.department === filters.department &&
      next.position === filters.position
    )
      query.refetch();
    else setFilters(next);
  }
  function clear() {
    setInputs({ department: "", position: "" });
    setFilters({ department: "", position: "" });
  }

  return (
    <>
      <PageHeading
        title="Your people, at a glance."
        description="Keep your employee details organized and up to date."
      >
        <Link className="button button-primary" to="/employees/add">
          <Icon name="plus" size={18} />
          Add employee
        </Link>
      </PageHeading>
      <SuccessNotice>{notice}</SuccessNotice>
      <section className="summary-strip" aria-label="Directory summary">
        <div>
          <span className="summary-icon">
            <Icon name="people" />
          </span>
          <div>
            <strong>{query.data ? employees.length : "—"}</strong>
            <span>
              {searching ? "Matching employees" : "Employees in your directory"}
            </span>
          </div>
        </div>
        <div className="summary-context">
          <span className="status-dot" />
          {searching ? "Search results" : "Your private directory"}
        </div>
      </section>
      <section
        className="panel directory-panel"
        aria-labelledby="directory-title"
      >
        <div className="panel-heading">
          <div>
            <h2 id="directory-title">Employee directory</h2>
            <p>Find a person by their department or position.</p>
          </div>
          <span className="count-badge">
            {employees.length}{" "}
            {employees.length === 1 ? "employee" : "employees"}
          </span>
        </div>
        <form className="search-form" onSubmit={search}>
          <div className="field">
            <label htmlFor="search-department">Department</label>
            <input
              id="search-department"
              placeholder="e.g. Engineering"
              maxLength={100}
              value={inputs.department}
              onChange={(event) =>
                setInputs({ ...inputs, department: event.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="search-position">Position</label>
            <input
              id="search-position"
              placeholder="e.g. Developer"
              maxLength={100}
              value={inputs.position}
              onChange={(event) =>
                setInputs({ ...inputs, position: event.target.value })
              }
            />
          </div>
          <button
            className="button button-primary"
            type="submit"
            disabled={query.isFetching}
          >
            <Icon name="search" size={17} />
            Search
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={clear}
          >
            Clear
          </button>
        </form>
        {searching && (
          <p className="filter-description">
            Showing matches for{" "}
            {[
              filters.department && `department “${filters.department}”`,
              filters.position && `position “${filters.position}”`,
            ]
              .filter(Boolean)
              .join(" and ")}
            .
          </p>
        )}
        {query.isPending ? (
          <Loading message="Loading employees..." />
        ) : query.isError ? (
          <div className="panel-state">
            <ErrorNotice error={query.error} />
            <button
              className="button button-secondary"
              onClick={() => query.refetch()}
            >
              Try again
            </button>
          </div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name={searching ? "search" : "people"} size={32} />
            </span>
            <h3>
              {searching
                ? "No matching employees"
                : "Your directory starts here."}
            </h3>
            <p>
              {searching
                ? "Try another department or position, or clear your search."
                : "Add your first employee to bring your workspace to life."}
            </p>
            {searching ? (
              <button className="button button-secondary" onClick={clear}>
                Clear search
              </button>
            ) : (
              <Link className="button button-primary" to="/employees/add">
                <Icon name="plus" size={17} />
                Add your first employee
              </Link>
            )}
          </div>
        ) : (
          <div
            className="table-wrap"
            tabIndex={0}
            aria-label="Employee directory table"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Employee</th>
                  <th scope="col">Position</th>
                  <th scope="col">Department</th>
                  <th scope="col">Salary</th>
                  <th scope="col">Joined</th>
                  <th scope="col" className="actions-cell">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee._id}>
                    <td>
                      <div className="employee-cell">
                        <EmployeeAvatar employee={employee} />
                        <div>
                          <Link
                            className="employee-name"
                            to={`/employees/${employee._id}`}
                          >
                            {employee.first_name} {employee.last_name}
                          </Link>
                          <span className="employee-email">
                            {employee.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>{employee.position}</td>
                    <td>
                      <span className="department-badge">
                        {employee.department}
                      </span>
                    </td>
                    <td className="nowrap">{money(employee.salary)}</td>
                    <td className="nowrap">
                      {dateLabel(employee.date_of_joining)}
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link
                          to={`/employees/${employee._id}`}
                          aria-label={`View ${employee.first_name} ${employee.last_name}`}
                        >
                          View
                        </Link>
                        <Link
                          to={`/employees/${employee._id}/edit`}
                          aria-label={`Edit ${employee.first_name} ${employee.last_name}`}
                        >
                          Edit
                        </Link>
                        <button
                          className="text-danger"
                          onClick={() => {
                            remove.reset();
                            setSelected(employee);
                          }}
                          aria-label={`Delete ${employee.first_name} ${employee.last_name}`}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!query.isPending && !query.isError && employees.length > 0 && (
          <div className="table-footer">
            Showing {employees.length}{" "}
            {employees.length === 1 ? "employee" : "employees"}
            {searching ? " matching your search" : " in your workspace"}
            <span>Salary shown in CAD</span>
          </div>
        )}
      </section>
      {selected && (
        <DeleteDialog
          employee={selected}
          pending={remove.isPending}
          error={remove.error}
          onCancel={() => setSelected(null)}
          onConfirm={() => remove.mutate(selected._id)}
        />
      )}
    </>
  );
}

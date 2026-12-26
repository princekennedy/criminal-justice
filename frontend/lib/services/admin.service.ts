import { apiFetch } from "./http";
import type {
  AdminPermission,
  AdminRole,
  AdminUser,
  Department,
  DepartmentPayload,
  DepartmentUpdatePayload,
  PageResponse,
  RoleCreatePayload,
  RoleUpdatePayload,
  UserCreatePayload,
  UserUpdatePayload,
} from "@/lib/types";

export const userService = {
  list(size = 100): Promise<PageResponse<AdminUser>> {
    return apiFetch<PageResponse<AdminUser>>(`/api/admin/users?size=${size}`);
  },
  get(id: number): Promise<AdminUser> {
    return apiFetch<AdminUser>(`/api/admin/users/${id}`);
  },
  create(body: UserCreatePayload): Promise<AdminUser> {
    return apiFetch<AdminUser>("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  update(id: number, body: UserUpdatePayload): Promise<AdminUser> {
    return apiFetch<AdminUser>(`/api/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/admin/users/${id}`, { method: "DELETE" });
  },
  assignRoles(id: number, roleIds: number[]): Promise<AdminUser> {
    return apiFetch<AdminUser>(`/api/admin/users/${id}/roles`, {
      method: "PUT",
      body: JSON.stringify(roleIds),
    });
  },
  listRoles(): Promise<AdminRole[]> {
    return apiFetch<AdminRole[]>("/api/admin/roles");
  },
  createRole(body: RoleCreatePayload): Promise<AdminRole> {
    return apiFetch<AdminRole>("/api/admin/roles", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  updateRole(id: number, body: RoleUpdatePayload): Promise<AdminRole> {
    return apiFetch<AdminRole>(`/api/admin/roles/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  listPermissions(): Promise<AdminPermission[]> {
    return apiFetch<AdminPermission[]>("/api/admin/permissions");
  },
};

export const departmentsService = {
  list(size = 100): Promise<PageResponse<Department>> {
    return apiFetch<PageResponse<Department>>(`/api/admin/departments?size=${size}`);
  },
  get(id: number): Promise<Department> {
    return apiFetch<Department>(`/api/admin/departments/${id}`);
  },
  create(body: DepartmentPayload): Promise<Department> {
    return apiFetch<Department>("/api/admin/departments", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  update(id: number, body: DepartmentUpdatePayload): Promise<Department> {
    return apiFetch<Department>(`/api/admin/departments/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
  delete(id: number): Promise<void> {
    return apiFetch<void>(`/api/admin/departments/${id}`, { method: "DELETE" });
  },
};

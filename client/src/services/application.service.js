import { request } from './api.js';

/** Filters: `search`, `status` and `sort`. Empty ones are left out. */
export async function listApplications(filters = {}) {
  const used = Object.entries(filters).filter(([, value]) => value);
  const { applications } = await request(`/applications?${new URLSearchParams(used)}`);
  return applications;
}

export function getSummary() {
  return request('/applications/summary');
}

export async function getApplication(id) {
  const { application } = await request(`/applications/${id}`);
  return application;
}

export async function createApplication(values) {
  const { application } = await request('/applications', { method: 'POST', body: values });
  return application;
}

export async function updateApplication(id, changes) {
  const { application } = await request(`/applications/${id}`, { method: 'PATCH', body: changes });
  return application;
}

export async function changeStatus(id, status) {
  const { application } = await request(`/applications/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
  return application;
}

export function deleteApplication(id) {
  return request(`/applications/${id}`, { method: 'DELETE' });
}

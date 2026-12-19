import { request } from './api.js';

export async function listApplications() {
  const { applications } = await request('/applications');
  return applications;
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

export function deleteApplication(id) {
  return request(`/applications/${id}`, { method: 'DELETE' });
}

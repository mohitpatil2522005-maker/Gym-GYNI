import { api } from "./client";

export const getGroups = async () => {
  return api.get("/groups");
};

export const joinGroup = async (groupId: string) => {
  return api.post(`/groups/${groupId}/join`, {});
};

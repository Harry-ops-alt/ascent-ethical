// Service layer. The prototype returns sample data; in the back-end phase each
// function is re-implemented against Supabase without changing any screen.
import { applications, enquiries, people, roles, type Application, type RoleKey } from "./data";

export const ApplicationService = {
  list: (): Application[] => applications,
  get: (id: string): Application | undefined => applications.find((a) => a.id === id),
  byOwner: (personId: string) => applications.filter((a) => a.owner === personId),
};

export const EnquiryService = {
  list: () => enquiries,
};

export const PeopleService = {
  get: (id: string) => people[id],
  forRole: (key: RoleKey) => {
    const r = roles.find((x) => x.key === key)!;
    return { role: r, person: people[r.personId] };
  },
};

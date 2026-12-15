import team from "@/content/team.json";
export type CompanyPerson = {
  id: string;
  name: string;
  role: string;
  initials: string;
  image: string;
  bio: string;
};

export const companyPeople: CompanyPerson[] = team.people;

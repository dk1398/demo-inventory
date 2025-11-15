export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified?: Date | null;
  password: string;
  role: string;
  image?: string | null;
  state: boolean;
  createdAt: Date;
}

export interface PersonalInformationI {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean | undefined;
  role: string;
  image?: string | null;
}

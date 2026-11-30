export interface DemoCredentials {
  email: string;
  password: string;
  name?: string;
  phone?: string;
}

export async function mockLogin(credentials: DemoCredentials) {
  return { user: { name: "Nour Ahmed", email: credentials.email }, demo: true };
}

export async function mockRegister(credentials: DemoCredentials) {
  return { user: { name: credentials.name?.trim() || "Nour Ahmed", email: credentials.email }, demo: true };
}

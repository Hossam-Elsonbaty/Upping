export function isStagingEnvironment(value = process.env.NEXT_PUBLIC_APP_ENV) {
  return value === "staging";
}

export function stagingRobots() {
  return { index: false, follow: false };
}

export function stagingRobotsFile() {
  return { rules: { userAgent: "*", disallow: "/" } };
}

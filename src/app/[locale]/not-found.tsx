import Link from "next/link";

export default function NotFound() {
  return <div className="container-shell py-24 text-center"><p className="text-7xl font-bold text-primary">404</p><h1 className="mt-5 text-2xl font-bold">We could not find that page</h1><Link href="/ar" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-white">Go home</Link></div>;
}

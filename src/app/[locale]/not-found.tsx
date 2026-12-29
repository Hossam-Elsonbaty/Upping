import { Logo } from "@/components/ui/Logo";
import Link from "next/link";

export default function NotFound() {
  return <div className="container-shell py-24 text-center"><Logo centered /><p className="text-7xl font-bold text-green-900">404</p><h1 className="mt-5 text-2xl font-bold">We could not find that page</h1><Link href="/ar" className="mt-6 inline-block rounded-full bg-green-900 px-6 py-3 text-sm font-bold text-sand-100">Go home</Link></div>;
}

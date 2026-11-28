import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-[#6B6B6B] mb-4">
        Error 404
      </p>
      <h1 className="text-5xl sm:text-6xl font-bold text-[#000000] tracking-tight">
        Page Not Found
      </h1>
      <p className="mt-4 text-sm sm:text-base text-[#1A1A1A] max-w-md mx-auto">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="btn-primary px-6 py-3.5 text-xs uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}

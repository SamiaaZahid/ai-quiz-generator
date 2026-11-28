import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#D9D9D9] bg-[#FFFFFF] mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B6B6B]">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#000000]">AI Quiz Generator</span>
          <span>·</span>
          <span>Powered by Google Gemini</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/create" className="hover:text-[#000000] transition-colors">
            Create
          </Link>
          <Link href="/history" className="hover:text-[#000000] transition-colors">
            History
          </Link>
          <Link href="/about" className="hover:text-[#000000] transition-colors">
            About &amp; Help
          </Link>
        </div>
      </div>
    </footer>
  );
}

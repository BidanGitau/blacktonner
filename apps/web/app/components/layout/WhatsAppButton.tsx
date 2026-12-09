import { BRAND } from "~/lib/brand";

const BASE = `https://wa.me/${BRAND.whatsappNumber}`;

/** Floating WhatsApp chat button, fixed to the right edge of every public page. */
export function WhatsAppButton() {
  return (
    <a
      href={`${BASE}?text=${encodeURIComponent("Hello, I have a question about your products.")}`}
      onClick={(e) => {
        // Include the page the visitor is on so the sales team knows what they're asking about.
        e.currentTarget.href = `${BASE}?text=${encodeURIComponent(`Hello, I'm interested in this: ${window.location.href}`)}`;
      }}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="glass fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full text-[#25D366] transition-transform hover:scale-105 active:scale-95 md:bottom-8 md:right-6"
      style={{ borderRadius: "9999px" }}
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/25" aria-hidden />
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="currentColor" aria-hidden>
        <path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.19 1.6 6.01L4 29l8.1-1.57a12.04 12.04 0 0 0 3.94.66h.01C22.7 28.09 28 22.69 28 16.05 28 9.4 22.7 3 16.04 3Zm0 22.05h-.01c-1.2 0-2.38-.32-3.4-.93l-.24-.15-4.8.93.95-4.68-.16-.25a10.01 10.01 0 0 1-1.54-5.33c0-5.54 4.5-10.04 10.05-10.04 5.53 0 10.03 4.5 10.03 10.05 0 5.53-4.5 10.4-10.88 10.4Zm5.5-7.5c-.3-.15-1.78-.88-2.06-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.17-1.43-.07-.13-.27-.2-.57-.35Z" />
      </svg>
    </a>
  );
}

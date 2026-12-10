/** Eight-pointed star, a nod to Arabic geometric patterns. */
export default function Star({ className = "star" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M12 0l3.1 4.6L20.5 3.5l-1.1 5.4L24 12l-4.6 3.1 1.1 5.4-5.4-1.1L12 24l-3.1-4.6-5.4 1.1 1.1-5.4L0 12l4.6-3.1L3.5 3.5l5.4 1.1z"
      />
    </svg>
  );
}
